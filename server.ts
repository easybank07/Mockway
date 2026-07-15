import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { db } from "./src/db/index.ts";
import { users, bookmarks, purchasedItems, testAttempts } from "./src/db/schema.ts";
import { eq, and, desc } from "drizzle-orm";
import { requireAuth, AuthRequest } from "./src/middleware/auth.ts";
import { GoogleGenAI, Type } from "@google/genai";

let aiInstance: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not defined. Please add it in Settings > Secrets.");
  }
  if (!aiInstance) {
    aiInstance = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiInstance;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Sync user profile (Upsert)
  app.post("/api/users/sync", requireAuth, async (req: AuthRequest, res) => {
    const { uid, email, name, role, coins, streak, badges, lastActiveDate } = req.body;
    try {
      const result = await db.insert(users)
        .values({
          uid: req.user.uid,
          email: email || req.user.email || "",
          name: name || req.user.name || "Aspirant",
          role: role || "student",
          coins: coins !== undefined ? coins : 200,
          streak: streak !== undefined ? streak : 1,
          badges: badges ? JSON.stringify(badges) : "[]",
          lastActiveDate: lastActiveDate || new Date().toISOString().split("T")[0],
        })
        .onConflictDoUpdate({
          target: users.uid,
          set: {
            email: email || req.user.email || "",
            name: name || req.user.name || "Aspirant",
            coins: coins !== undefined ? coins : 200,
            streak: streak !== undefined ? streak : 1,
            badges: badges ? JSON.stringify(badges) : "[]",
            lastActiveDate: lastActiveDate || new Date().toISOString().split("T")[0],
          }
        })
        .returning();

      res.json(result[0]);
    } catch (error: any) {
      console.error("Failed to sync user:", error);
      res.status(500).json({ error: "Failed to sync user database profile." });
    }
  });

  // Get user profile
  app.get("/api/users/profile", requireAuth, async (req: AuthRequest, res) => {
    try {
      const result = await db.select().from(users).where(eq(users.uid, req.user.uid));
      if (result.length === 0) {
        return res.status(404).json({ error: "User profile not found in Cloud SQL" });
      }
      const profile = result[0];
      res.json({
        ...profile,
        badges: JSON.parse(profile.badges || "[]")
      });
    } catch (error: any) {
      console.error("Failed to fetch user profile:", error);
      res.status(500).json({ error: "Failed to fetch user profile" });
    }
  });

  // Get bookmarks
  app.get("/api/bookmarks", requireAuth, async (req: AuthRequest, res) => {
    try {
      const result = await db.select().from(bookmarks).where(eq(bookmarks.userId, req.user.uid));
      res.json(result.map(b => b.itemId));
    } catch (error: any) {
      console.error("Failed to fetch bookmarks:", error);
      res.status(500).json({ error: "Failed to fetch bookmarks" });
    }
  });

  // Add or toggle bookmark
  app.post("/api/bookmarks/toggle", requireAuth, async (req: AuthRequest, res) => {
    const { itemId } = req.body;
    if (!itemId) return res.status(400).json({ error: "Missing itemId" });
    try {
      const existing = await db.select().from(bookmarks).where(
        and(eq(bookmarks.userId, req.user.uid), eq(bookmarks.itemId, itemId))
      );
      if (existing.length > 0) {
        await db.delete(bookmarks).where(
          and(eq(bookmarks.userId, req.user.uid), eq(bookmarks.itemId, itemId))
        );
        res.json({ bookmarked: false });
      } else {
        await db.insert(bookmarks).values({
          userId: req.user.uid,
          itemId,
        });
        res.json({ bookmarked: true });
      }
    } catch (error: any) {
      console.error("Failed to toggle bookmark:", error);
      res.status(500).json({ error: "Failed to toggle bookmark" });
    }
  });

  // Get purchased items
  app.get("/api/purchased-items", requireAuth, async (req: AuthRequest, res) => {
    try {
      const result = await db.select().from(purchasedItems).where(eq(purchasedItems.userId, req.user.uid));
      res.json(result.map(pi => pi.itemId));
    } catch (error: any) {
      console.error("Failed to fetch purchased items:", error);
      res.status(500).json({ error: "Failed to fetch purchased items" });
    }
  });

  // Purchase item
  app.post("/api/purchased-items", requireAuth, async (req: AuthRequest, res) => {
    const { itemId, priceInCoins } = req.body;
    if (!itemId) return res.status(400).json({ error: "Missing itemId" });
    try {
      const uResult = await db.select().from(users).where(eq(users.uid, req.user.uid));
      if (uResult.length === 0) return res.status(404).json({ error: "User profile not found" });
      const userProfile = uResult[0];

      if (userProfile.coins < priceInCoins) {
        return res.status(400).json({ error: "Insufficient coins" });
      }

      await db.transaction(async (tx) => {
        await tx.update(users)
          .set({ coins: userProfile.coins - priceInCoins })
          .where(eq(users.uid, req.user.uid));
          
        await tx.insert(purchasedItems).values({
          userId: req.user.uid,
          itemId,
        });
      });

      res.json({ success: true });
    } catch (error: any) {
      console.error("Failed to purchase item:", error);
      res.status(500).json({ error: "Failed to purchase item" });
    }
  });

  // Get test attempts
  app.get("/api/test-attempts", requireAuth, async (req: AuthRequest, res) => {
    try {
      const result = await db.select().from(testAttempts).where(eq(testAttempts.studentId, req.user.uid));
      res.json(result);
    } catch (error: any) {
      console.error("Failed to fetch test attempts:", error);
      res.status(500).json({ error: "Failed to fetch test attempts" });
    }
  });

  // Submit test attempt
  app.post("/api/test-attempts", requireAuth, async (req: AuthRequest, res) => {
    const attemptData = req.body;
    try {
      const result = await db.insert(testAttempts)
        .values({
          testId: attemptData.testId,
          testTitle: attemptData.testTitle,
          studentId: req.user.uid,
          studentName: attemptData.studentName || req.user.name || "Student",
          score: attemptData.score,
          totalMarks: attemptData.totalMarks,
          correctAnswers: attemptData.correctAnswers,
          wrongAnswers: attemptData.wrongAnswers,
          skippedQuestions: attemptData.skippedQuestions,
          totalQuestions: attemptData.totalQuestions,
          timeSpentSeconds: attemptData.timeSpentSeconds,
          accuracy: attemptData.accuracy,
          percentile: attemptData.percentile || 100,
          rank: attemptData.rank || 1,
          submittedAt: attemptData.submittedAt || new Date().toISOString(),
        })
        .returning();

      if (attemptData.accuracy >= 50) {
        const rewardCoins = attemptData.accuracy >= 90 ? 100 : (attemptData.accuracy >= 70 ? 50 : 25);
        const uResult = await db.select().from(users).where(eq(users.uid, req.user.uid));
        if (uResult.length > 0) {
          const userProfile = uResult[0];
          await db.update(users)
            .set({ coins: userProfile.coins + rewardCoins })
            .where(eq(users.uid, req.user.uid));
        }
      }

      res.json(result[0]);
    } catch (error: any) {
      console.error("Failed to save test attempt:", error);
      res.status(500).json({ error: "Failed to save test attempt" });
    }
  });

  // Get leaderboard
  app.get("/api/leaderboard", async (req, res) => {
    try {
      const result = await db.select().from(users)
        .orderBy(desc(users.coins))
        .limit(20);
      
      const mapped = result.map((u, index) => ({
        uid: u.uid,
        name: u.name,
        score: u.coins * 5 + 50,
        coins: u.coins,
        rank: index + 1
      }));
      res.json(mapped);
    } catch (error: any) {
      console.error("Failed to fetch leaderboard:", error);
      res.status(500).json({ error: "Failed to fetch leaderboard" });
    }
  });

  // AI Assistant endpoint
  app.post("/api/ai", requireAuth, async (req: AuthRequest, res) => {
    const { action, payload } = req.body;
    if (!action) return res.status(400).json({ error: "Missing action parameter" });

    try {
      const ai = getGeminiClient();

      if (action === "generate-question") {
        const { subject, topic, difficulty, type, context } = payload || {};
        const systemInstruction = `You are an expert exam designer for Indian government and competitive exams (SBI, IBPS, RBI, SSC, CAT, UPSC, etc.).
Generate a high-quality, professional, realistic test question matching the specified parameters.
The question, options, and explanation MUST be provided in both English and Hindi.
Output strictly JSON matching this structure:
{
  "titleEn": "The question text in English, properly formatted. Feel free to use simple math or LaTeX like $$\\frac{a}{b}$$ if required.",
  "titleHi": "The question text in Hindi.",
  "optionsEn": ["Option A", "Option B", "Option C", "Option D"],
  "optionsHi": ["विकल्प A", "विकल्प B", "विकल्प C", "विकल्प D"],
  "correctAnswer": 0, // 0-based index of the correct option
  "explanationEn": "Detailed explanatory solution in English.",
  "explanationHi": "Detailed explanatory solution in Hindi."
}`;

        const prompt = `Generate a question:
Subject: ${subject || "General Aptitude"}
Topic: ${topic || "Data Interpretation"}
Difficulty: ${difficulty || "Medium"}
Question Type: ${type || "MCQ"}
Additional context/passage (if any): ${context || "None"}`;

        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
          config: {
            systemInstruction,
            responseMimeType: "application/json",
          },
        });

        const data = JSON.parse(response.text || "{}");
        return res.json(data);
      }

      if (action === "generate-explanation") {
        const { questionEn, questionHi, optionsEn, optionsHi, correctAnswer } = payload || {};
        const systemInstruction = `You are an expert tutor. Create deep, clear, step-by-step explanations for the given question in both English and Hindi.
Output strictly JSON:
{
  "explanationEn": "Step-by-step explanation in English",
  "explanationHi": "Detailed explanation in Hindi"
}`;

        const prompt = `Question English: ${questionEn}
Question Hindi: ${questionHi}
Options English: ${JSON.stringify(optionsEn)}
Options Hindi: ${JSON.stringify(optionsHi)}
Correct Option Index: ${correctAnswer}`;

        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
          config: {
            systemInstruction,
            responseMimeType: "application/json",
          },
        });

        const data = JSON.parse(response.text || "{}");
        return res.json(data);
      }

      if (action === "generate-hint") {
        const { questionEn, questionHi } = payload || {};
        const systemInstruction = `You are an expert tutor. Provide a very helpful hint to help students solve the question without giving away the final answer. Provide both English and Hindi.
Output strictly JSON:
{
  "hintEn": "Hint in English",
  "hintHi": "Hint in Hindi"
}`;

        const prompt = `Question English: ${questionEn}
Question Hindi: ${questionHi}`;

        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
          config: {
            systemInstruction,
            responseMimeType: "application/json",
          },
        });

        const data = JSON.parse(response.text || "{}");
        return res.json(data);
      }

      if (action === "translate") {
        const { text, direction } = payload || {};
        const systemInstruction = `You are an expert translator specialized in competitive education terms. Translate the provided text. Keep LaTeX formulas and numbers intact.
Output strictly JSON:
{
  "translatedText": "The translated text"
}`;

        const prompt = `Text to translate: "${text}"
Direction: ${direction || "en-to-hi"}`;

        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
          config: {
            systemInstruction,
            responseMimeType: "application/json",
          },
        });

        const data = JSON.parse(response.text || "{}");
        return res.json(data);
      }

      if (action === "suggest-difficulty") {
        const { questionEn, optionsEn } = payload || {};
        const systemInstruction = `Evaluate the complexity of the given question and return the suggested difficulty level (Easy, Medium, Hard) and a brief reason.
Output strictly JSON:
{
  "difficulty": "Easy",
  "rationale": "Brief rationale in English"
}`;

        const prompt = `Question: ${questionEn}
Options: ${JSON.stringify(optionsEn)}`;

        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
          config: {
            systemInstruction,
            responseMimeType: "application/json",
          },
        });

        const data = JSON.parse(response.text || "{}");
        return res.json(data);
      }

      if (action === "detect-duplicate") {
        const { questionText, existingQuestions } = payload || {};
        const systemInstruction = `Compare the new question against the list of existing questions. Assess semantic similarity and check if it is a duplicate or a minor rephrasing of any of them.
Output strictly JSON:
{
  "isDuplicate": false,
  "confidence": 0,
  "matchText": "The matched existing question if similarity is high, else empty"
}`;

        const prompt = `New Question: ${questionText}
Existing Questions list: ${JSON.stringify(existingQuestions || [])}`;

        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
          config: {
            systemInstruction,
            responseMimeType: "application/json",
          },
        });

        const data = JSON.parse(response.text || "{}");
        return res.json(data);
      }

      return res.status(400).json({ error: `Unknown action: ${action}` });
    } catch (error: any) {
      console.error("AI Assistant service error:", error);
      return res.status(500).json({ error: error.message || "AI Assistant service failed." });
    }
  });

  // Vite middleware setup
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
