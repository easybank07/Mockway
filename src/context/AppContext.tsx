import React, { createContext, useContext, useState, useEffect } from "react";
import { UserProfile, UserRole, MockTest, BlogPost, Ebook, AppNotification, ExamPattern, DISet } from "../types";
import { MockWayDB } from "../data";
import { DEFAULT_CMS_SETTINGS } from "../cmsData";
import { 
  auth, 
  googleSignIn, 
  googleSignOut, 
  getCachedAccessToken, 
  setCachedAccessToken 
} from "../lib/firebase.ts";
import { onAuthStateChanged, User } from "firebase/auth";
import { getAllTestsFromFirestore, saveTestToFirestore, deleteTestFromFirestore } from "../lib/examFirestore";
import { getAllPatternsFromFirestore, savePatternToFirestore, deletePatternFromFirestore, duplicatePatternInFirestore } from "../lib/patternFirestore";
import { getAllDISetsFromFirestore, saveDISetToFirestore, deleteDISetFromFirestore } from "../lib/diFirestore";

interface ToastMessage {
  id: string;
  message: string;
  type: "success" | "error" | "info" | "warning";
}

interface AppContextType {
  theme: "light" | "dark";
  toggleTheme: () => void;
  user: UserProfile | null;
  login: (role: UserRole, email: string, name: string) => void;
  logout: () => void;
  currentScreen: string;
  navigateTo: (screen: string) => void;
  activeTest: MockTest | null;
  startTest: (test: MockTest) => void;
  finishTest: () => void;
  activeBlog: BlogPost | null;
  readBlog: (blog: BlogPost) => void;
  activeEbook: Ebook | null;
  readEbook: (ebook: Ebook) => void;
  toasts: ToastMessage[];
  showToast: (message: string, type?: "success" | "error" | "info" | "warning") => void;
  removeToast: (id: string) => void;
  bookmarks: string[];
  toggleBookmark: (itemId: string) => void;
  purchasedIds: string[];
  buyPremiumItem: (itemId: string, priceInCoins: number) => Promise<boolean>;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  refreshUserData: () => void;
  // Firebase Auth and Workspace Additions
  firebaseUser: User | null;
  googleAccessToken: string | null;
  signInWithGoogle: () => Promise<void>;
  testAttemptsList: any[];
  loadAttempts: () => Promise<void>;
  submitTestAttempt: (attempt: any) => Promise<void>;
  // Dynamic No-Code CMS Extensions
  cmsSettings: typeof DEFAULT_CMS_SETTINGS;
  updateCmsSettings: (newSettings: typeof DEFAULT_CMS_SETTINGS, actionSummary?: string) => void;
  undoCmsChange: () => void;
  cmsVersionLogs: { id: string; timestamp: string; summary: string; settingsSnapshot: typeof DEFAULT_CMS_SETTINGS }[];
  restoreCmsSnapshot: (settings: typeof DEFAULT_CMS_SETTINGS) => void;
  activityLogs: { id: string; timestamp: string; action: string; user: string }[];
  addActivityLog: (action: string) => void;
  // Exam Engine Additions
  tests: MockTest[];
  saveTest: (test: MockTest) => Promise<void>;
  deleteTest: (testId: string) => Promise<void>;
  loadTests: () => Promise<void>;
  // Exam Pattern Builder Additions
  patterns: ExamPattern[];
  savePattern: (pattern: ExamPattern) => Promise<void>;
  deletePattern: (patternId: string) => Promise<void>;
  loadPatterns: () => Promise<void>;
  duplicatePattern: (pattern: ExamPattern) => Promise<void>;
  // Data Interpretation Builder Additions
  diSets: DISet[];
  saveDISet: (set: DISet) => Promise<void>;
  deleteDISet: (setId: string) => Promise<void>;
  loadDISets: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [user, setUser] = useState<UserProfile | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [googleAccessToken, setGoogleAccessToken] = useState<string | null>(null);
  const [currentScreen, setCurrentScreen] = useState<string>("home");
  const [activeTest, setActiveTest] = useState<MockTest | null>(null);
  const [activeBlog, setActiveBlog] = useState<BlogPost | null>(null);
  const [activeEbook, setActiveEbook] = useState<Ebook | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [purchasedIds, setPurchasedIds] = useState<string[]>([]);
  const [testAttemptsList, setTestAttemptsList] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>("");

  // No-Code CMS States
  const [cmsSettings, setCmsSettings] = useState<typeof DEFAULT_CMS_SETTINGS>(() => {
    try {
      const stored = localStorage.getItem("mockway_cms_settings");
      return stored ? JSON.parse(stored) : DEFAULT_CMS_SETTINGS;
    } catch {
      return DEFAULT_CMS_SETTINGS;
    }
  });

  const [cmsUndoStack, setCmsUndoStack] = useState<typeof DEFAULT_CMS_SETTINGS[]>([]);

  const [cmsVersionLogs, setCmsVersionLogs] = useState<{ id: string; timestamp: string; summary: string; settingsSnapshot: typeof DEFAULT_CMS_SETTINGS }[]>(() => {
    try {
      const stored = localStorage.getItem("mockway_cms_version_logs");
      return stored ? JSON.parse(stored) : [
        { id: "v-initial", timestamp: new Date().toISOString(), summary: "System Initialized", settingsSnapshot: DEFAULT_CMS_SETTINGS }
      ];
    } catch {
      return [{ id: "v-initial", timestamp: new Date().toISOString(), summary: "System Initialized", settingsSnapshot: DEFAULT_CMS_SETTINGS }];
    }
  });

  const [activityLogs, setActivityLogs] = useState<{ id: string; timestamp: string; action: string; user: string }[]>(() => {
    try {
      const stored = localStorage.getItem("mockway_activity_logs");
      return stored ? JSON.parse(stored) : [
        { id: "log-1", timestamp: new Date().toISOString(), action: "MockWay CMS Portal started successfully", user: "System" }
      ];
    } catch {
      return [{ id: "log-1", timestamp: new Date().toISOString(), action: "MockWay CMS Portal started successfully", user: "System" }];
    }
  });

  // Exam Engine states
  const [tests, setTests] = useState<MockTest[]>([]);

  const loadTests = async () => {
    try {
      const dbTests = await getAllTestsFromFirestore();
      if (dbTests && dbTests.length > 0) {
        setTests(dbTests);
        dbTests.forEach(t => MockWayDB.saveTest(t));
      } else {
        setTests(MockWayDB.getTests());
      }
    } catch (error) {
      console.error("Firestore test load error:", error);
      setTests(MockWayDB.getTests());
    }
  };

  // Exam Pattern Builder states
  const [patterns, setPatterns] = useState<ExamPattern[]>([]);

  const loadPatterns = async () => {
    try {
      const dbPatterns = await getAllPatternsFromFirestore();
      setPatterns(dbPatterns);
    } catch (error) {
      console.error("Firestore pattern load error:", error);
    }
  };

  const savePattern = async (pattern: ExamPattern) => {
    try {
      await savePatternToFirestore(pattern);
      await loadPatterns();
      showToast(`Successfully saved pattern "${pattern.name}" to Firestore!`, "success");
    } catch (error) {
      console.error("Firestore pattern save error:", error);
      showToast("Failed to save pattern.", "error");
    }
  };

  const deletePattern = async (patternId: string) => {
    try {
      await deletePatternFromFirestore(patternId);
      await loadPatterns();
      showToast("Successfully deleted pattern from Firestore.", "success");
    } catch (error) {
      console.error("Firestore pattern delete error:", error);
      showToast("Failed to delete pattern.", "error");
    }
  };

  const duplicatePattern = async (pattern: ExamPattern) => {
    try {
      await duplicatePatternInFirestore(pattern);
      await loadPatterns();
      showToast(`Successfully duplicated pattern "${pattern.name}"!`, "success");
    } catch (error) {
      console.error("Firestore pattern duplicate error:", error);
      showToast("Failed to duplicate pattern.", "error");
    }
  };

  // Data Interpretation Builder state & handlers
  const [diSets, setDiSets] = useState<DISet[]>([]);

  const loadDISets = async () => {
    try {
      const dbSets = await getAllDISetsFromFirestore();
      setDiSets(dbSets);
    } catch (error) {
      console.error("Firestore DI sets load error:", error);
    }
  };

  const saveDISet = async (set: DISet) => {
    try {
      await saveDISetToFirestore(set);
      await loadDISets();
      showToast(`Successfully saved DI Set "${set.title}" to Firestore!`, "success");
    } catch (error) {
      console.error("Firestore DI set save error:", error);
      showToast("Failed to save DI set.", "error");
    }
  };

  const deleteDISet = async (setId: string) => {
    try {
      await deleteDISetFromFirestore(setId);
      await loadDISets();
      showToast("Successfully deleted DI Set from Firestore.", "success");
    } catch (error) {
      console.error("Firestore DI set delete error:", error);
      showToast("Failed to delete DI set.", "error");
    }
  };

  const saveTest = async (test: MockTest) => {
    try {
      await saveTestToFirestore(test);
      MockWayDB.saveTest(test);
      await loadTests();
      showToast(`Successfully published ${test.title} to Firestore!`, "success");
    } catch (error) {
      console.error("Firestore test save error:", error);
      MockWayDB.saveTest(test);
      await loadTests();
      showToast("Saved to local offline cache (Firestore pending).", "warning");
    }
  };

  const deleteTest = async (testId: string) => {
    try {
      await deleteTestFromFirestore(testId);
      MockWayDB.deleteTest(testId);
      await loadTests();
      showToast("Deleted mock test from Firestore.", "success");
    } catch (error) {
      console.error("Firestore test delete error:", error);
      MockWayDB.deleteTest(testId);
      await loadTests();
      showToast("Removed from local offline cache (Firestore pending).", "warning");
    }
  };

  const addActivityLog = (action: string) => {
    const newLog = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
      action,
      user: user?.email || "Administrator"
    };
    setActivityLogs(prev => {
      const updated = [newLog, ...prev].slice(0, 50);
      localStorage.setItem("mockway_activity_logs", JSON.stringify(updated));
      return updated;
    });
  };

  const updateCmsSettings = (newSettings: typeof DEFAULT_CMS_SETTINGS, actionSummary?: string) => {
    setCmsUndoStack(prev => [...prev, cmsSettings]);
    setCmsSettings(newSettings);
    localStorage.setItem("mockway_cms_settings", JSON.stringify(newSettings));

    const summary = actionSummary || "Settings changed via No-Code Control Panel";
    addActivityLog(summary);

    const newVersion = {
      id: `v-${Date.now()}`,
      timestamp: new Date().toISOString(),
      summary,
      settingsSnapshot: newSettings
    };
    setCmsVersionLogs(prev => {
      const updated = [newVersion, ...prev].slice(0, 30);
      localStorage.setItem("mockway_cms_version_logs", JSON.stringify(updated));
      return updated;
    });
  };

  const undoCmsChange = () => {
    if (cmsUndoStack.length === 0) {
      showToast("Nothing left to undo!", "warning");
      return;
    }
    const previous = cmsUndoStack[cmsUndoStack.length - 1];
    setCmsUndoStack(prev => prev.slice(0, prev.length - 1));
    setCmsSettings(previous);
    localStorage.setItem("mockway_cms_settings", JSON.stringify(previous));
    addActivityLog("Reverted last change (Undo)");
    showToast("Last change reverted successfully!", "info");
  };

  const restoreCmsSnapshot = (settings: typeof DEFAULT_CMS_SETTINGS) => {
    setCmsUndoStack(prev => [...prev, cmsSettings]);
    setCmsSettings(settings);
    localStorage.setItem("mockway_cms_settings", JSON.stringify(settings));
    addActivityLog("Restored settings from backup log");
    showToast("System settings restored from historical log!", "success");
  };

  // Helper to generate fetch auth headers dynamically
  const getAuthHeaders = async () => {
    if (auth.currentUser) {
      try {
        const idToken = await auth.currentUser.getIdToken(true);
        return {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${idToken}`
        };
      } catch (err) {
        console.error("Failed to fetch ID token:", err);
      }
    }
    return {
      "Content-Type": "application/json"
    };
  };

  // Sync state with SQL backend if user is authenticated
  const syncStateFromBackend = async (currentUser: User) => {
    try {
      const headers = await getAuthHeaders();
      
      // 1. Fetch user profile
      const profRes = await fetch("/api/users/profile", { headers });
      if (profRes.ok) {
        const profile = await profRes.json();
        setUser({
          uid: profile.uid,
          name: profile.name,
          email: profile.email,
          role: profile.role as UserRole,
          coins: profile.coins,
          streak: profile.streak,
          badges: profile.badges || [],
          lastActiveDate: profile.lastActiveDate,
        });
      } else {
        // If profile doesn't exist, sync initial profile
        const initialSyncRes = await fetch("/api/users/sync", {
          method: "POST",
          headers,
          body: JSON.stringify({
            name: currentUser.displayName || "Aspirant",
            email: currentUser.email || "",
            role: "student",
            coins: 200,
            streak: 1,
            badges: ["Novice Aspirant"],
            lastActiveDate: new Date().toISOString().split("T")[0]
          })
        });
        if (initialSyncRes.ok) {
          const profile = await initialSyncRes.json();
          setUser({
            uid: profile.uid,
            name: profile.name,
            email: profile.email,
            role: profile.role as UserRole,
            coins: profile.coins,
            streak: profile.streak,
            badges: JSON.parse(profile.badges || "[]"),
            lastActiveDate: profile.lastActiveDate,
          });
        }
      }

      // 2. Fetch bookmarks
      const bRes = await fetch("/api/bookmarks", { headers });
      if (bRes.ok) {
        const bData = await bRes.json();
        setBookmarks(bData);
      }

      // 3. Fetch purchased items
      const pRes = await fetch("/api/purchased-items", { headers });
      if (pRes.ok) {
        const pData = await pRes.json();
        setPurchasedIds(pData);
      }

      // 4. Fetch test attempts
      const aRes = await fetch("/api/test-attempts", { headers });
      if (aRes.ok) {
        const aData = await aRes.json();
        setTestAttemptsList(aData);
      }
    } catch (error) {
      console.error("Failed to synchronize with SQL backend:", error);
      showToast("Backend connection failed. Using offline local fallback.", "warning");
    }
  };

  // Auth state listener setup
  useEffect(() => {
    loadTests();
    loadPatterns();
    loadDISets();
    // Theme setup
    const savedTheme = localStorage.getItem("mockway_theme") as "light" | "dark";
    const initialTheme = savedTheme || "light";
    setTheme(initialTheme);
    if (initialTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }

    // Listen to Firebase Auth state
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      setFirebaseUser(u);
      if (u) {
        setGoogleAccessToken(getCachedAccessToken());
        await syncStateFromBackend(u);
      } else {
        // Fallback to local mock session if not signed into Firebase
        const activeUid = localStorage.getItem("mockway_active_uid");
        if (activeUid) {
          const profile = MockWayDB.getProfile(activeUid);
          if (profile) {
            setUser(profile);
            setBookmarks(MockWayDB.getBookmarks(profile.uid));
            setPurchasedIds(MockWayDB.getPurchasedIds(profile.uid));
            setTestAttemptsList(MockWayDB.getAttempts(profile.uid));
          }
        } else {
          setUser(null);
          setBookmarks([]);
          setPurchasedIds([]);
          setTestAttemptsList([]);
        }
      }
    });

    return () => unsubscribe();
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === "light" ? "dark" : "light";
    setTheme(nextTheme);
    localStorage.setItem("mockway_theme", nextTheme);
    if (nextTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    showToast(`Switched to ${nextTheme} mode`, "info");
  };

  const signInWithGoogle = async () => {
    try {
      const loginResult = await googleSignIn();
      if (loginResult) {
        setGoogleAccessToken(loginResult.accessToken);
        setFirebaseUser(loginResult.user);
        await syncStateFromBackend(loginResult.user);
        showToast(`Signed in successfully as ${loginResult.user.displayName}!`, "success");
        setCurrentScreen("home");
      }
    } catch (err: any) {
      console.error("Google login error:", err);
      showToast(`Login failed: ${err.message || "Unknown error"}`, "error");
    }
  };

  const login = async (role: UserRole, email: string, name: string) => {
    // Local / Guest Mock login
    const cleanEmail = email.trim().toLowerCase();
    const mockUid = `uid-${role}-${cleanEmail.split("@")[0] || "user"}`;
    
    let profile = MockWayDB.getProfile(mockUid);
    if (!profile) {
      profile = {
        uid: mockUid,
        name: name || (role === "admin" ? "MockWay Administrator" : "Aspirant Student"),
        email: cleanEmail,
        role: role,
        coins: role === "admin" ? 99999 : 200,
        streak: 1,
        badges: role === "admin" ? ["Platform Admin"] : ["Novice Aspirant"],
        lastActiveDate: new Date().toISOString().split("T")[0]
      };
      MockWayDB.saveProfile(profile);
    }

    setUser(profile);
    localStorage.setItem("mockway_active_uid", profile.uid);
    setBookmarks(MockWayDB.getBookmarks(profile.uid));
    setPurchasedIds(MockWayDB.getPurchasedIds(profile.uid));
    setTestAttemptsList(MockWayDB.getAttempts(profile.uid));
    showToast(`Logged in successfully as ${profile.name}!`, "success");
    
    if (profile.role === "admin") {
      setCurrentScreen("admin");
    } else {
      setCurrentScreen("home");
    }
  };

  const logout = async () => {
    if (auth.currentUser) {
      await googleSignOut();
      setFirebaseUser(null);
      setGoogleAccessToken(null);
    }
    localStorage.removeItem("mockway_active_uid");
    setUser(null);
    setBookmarks([]);
    setPurchasedIds([]);
    setTestAttemptsList([]);
    setActiveTest(null);
    setActiveBlog(null);
    setActiveEbook(null);
    setCurrentScreen("home");
    showToast("Logged out successfully.", "info");
  };

  const navigateTo = (screen: string) => {
    setCurrentScreen(screen);
    if (screen !== "blog-read") setActiveBlog(null);
    if (screen !== "ebook-read") setActiveEbook(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const startTest = (test: MockTest) => {
    if (!user) {
      showToast("Please log in to attempt mock tests.", "warning");
      return;
    }
    if (!test.isFree && !purchasedIds.includes(test.id) && user.role !== "admin") {
      showToast("This is a premium test. Please purchase it using your coins first!", "warning");
      return;
    }
    setActiveTest(test);
    setCurrentScreen("test-engine");
  };

  const finishTest = () => {
    setActiveTest(null);
    navigateTo("student");
  };

  const readBlog = (blog: BlogPost) => {
    setActiveBlog(blog);
    navigateTo("blog-read");
  };

  const readEbook = (ebook: Ebook) => {
    if (!ebook.isPremium || purchasedIds.includes(ebook.id) || (user && user.role === "admin")) {
      setActiveEbook(ebook);
      navigateTo("ebook-read");
    } else {
      showToast("Please unlock this premium Ebook from the store first!", "warning");
    }
  };

  const showToast = (message: string, type: "success" | "error" | "info" | "warning" = "info") => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const toggleBookmark = async (itemId: string) => {
    if (!user) {
      showToast("Please log in to bookmark items.", "warning");
      return;
    }

    if (firebaseUser) {
      try {
        const headers = await getAuthHeaders();
        const res = await fetch("/api/bookmarks/toggle", {
          method: "POST",
          headers,
          body: JSON.stringify({ itemId })
        });
        if (res.ok) {
          const data = await res.json();
          setBookmarks(prev => 
            data.bookmarked ? [...prev, itemId] : prev.filter(id => id !== itemId)
          );
          showToast(
            data.bookmarked ? "Item added to Bookmarks" : "Item removed from Bookmarks",
            "success"
          );
          return;
        }
      } catch (err) {
        console.error("Failed to toggle bookmark in SQL:", err);
      }
    }

    // Fallback to local
    const bookmarked = MockWayDB.toggleBookmark(user.uid, itemId);
    setBookmarks(MockWayDB.getBookmarks(user.uid));
    showToast(
      bookmarked ? "Item added to Bookmarks" : "Item removed from Bookmarks",
      "success"
    );
  };

  const buyPremiumItem = async (itemId: string, priceInCoins: number): Promise<boolean> => {
    if (!user) {
      showToast("Please log in to purchase premium content.", "warning");
      return false;
    }
    if (purchasedIds.includes(itemId)) {
      showToast("You already own this item!", "info");
      return true;
    }
    if (user.coins < priceInCoins) {
      showToast(`Insufficient coins! You need ${priceInCoins} coins. Attempt more tests to earn coins.`, "error");
      return false;
    }

    if (firebaseUser) {
      try {
        const headers = await getAuthHeaders();
        const res = await fetch("/api/purchased-items", {
          method: "POST",
          headers,
          body: JSON.stringify({ itemId, priceInCoins })
        });
        if (res.ok) {
          setPurchasedIds(prev => [...prev, itemId]);
          setUser(prev => prev ? { ...prev, coins: prev.coins - priceInCoins } : null);
          showToast("Purchase successful! Item unlocked.", "success");
          return true;
        }
      } catch (err) {
        console.error("Failed to record SQL purchase:", err);
      }
    }

    // Fallback to local
    const updatedUser = { ...user, coins: user.coins - priceInCoins };
    setUser(updatedUser);
    MockWayDB.saveProfile(updatedUser);
    MockWayDB.purchaseItem(user.uid, itemId);
    setPurchasedIds(MockWayDB.getPurchasedIds(user.uid));
    showToast("Purchase successful! Item unlocked.", "success");
    return true;
  };

  const loadAttempts = async () => {
    if (firebaseUser) {
      try {
        const headers = await getAuthHeaders();
        const res = await fetch("/api/test-attempts", { headers });
        if (res.ok) {
          const attempts = await res.json();
          setTestAttemptsList(attempts);
        }
      } catch (err) {
        console.error("Failed to load attempts from SQL:", err);
      }
    }
  };

  const submitTestAttempt = async (attempt: any) => {
    if (!user) return;

    if (firebaseUser) {
      try {
        const headers = await getAuthHeaders();
        const res = await fetch("/api/test-attempts", {
          method: "POST",
          headers,
          body: JSON.stringify(attempt)
        });
        if (res.ok) {
          const savedAttempt = await res.json();
          setTestAttemptsList(prev => [savedAttempt, ...prev]);
          
          // Refresh user data to update reward coins
          const profRes = await fetch("/api/users/profile", { headers });
          if (profRes.ok) {
            const profile = await profRes.json();
            setUser(prev => prev ? { ...prev, coins: profile.coins } : null);
          }
          showToast("Test attempt submitted & saved to Cloud SQL!", "success");
          return;
        }
      } catch (err) {
        console.error("Failed to submit attempt to SQL:", err);
      }
    }

    // Fallback to local
    MockWayDB.saveAttempt(attempt);
    setTestAttemptsList(MockWayDB.getAttempts(user.uid));
    
    // Add local coins reward
    if (attempt.accuracy >= 50) {
      const reward = attempt.accuracy >= 90 ? 100 : (attempt.accuracy >= 70 ? 50 : 25);
      const updatedUser = { ...user, coins: user.coins + reward };
      setUser(updatedUser);
      MockWayDB.saveProfile(updatedUser);
      showToast(`Test submitted! Earned ${reward} coins.`, "success");
    }
  };

  const refreshUserData = async () => {
    if (firebaseUser) {
      await syncStateFromBackend(firebaseUser);
    } else if (user) {
      const profile = MockWayDB.getProfile(user.uid);
      if (profile) {
        setUser(profile);
      }
    }
  };

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        user,
        login,
        logout,
        currentScreen,
        navigateTo,
        activeTest,
        startTest,
        finishTest,
        activeBlog,
        readBlog,
        activeEbook,
        readEbook,
        toasts,
        showToast,
        removeToast,
        bookmarks,
        toggleBookmark,
        purchasedIds,
        buyPremiumItem,
        searchQuery,
        setSearchQuery,
        refreshUserData,
        // Firebase & Workspace context fields
        firebaseUser,
        googleAccessToken,
        signInWithGoogle,
        testAttemptsList,
        loadAttempts,
        submitTestAttempt,
        // Dynamic No-Code CMS Extensions
        cmsSettings,
        updateCmsSettings,
        undoCmsChange,
        cmsVersionLogs,
        restoreCmsSnapshot,
        activityLogs,
        addActivityLog,
        // Exam Engine Additions
        tests,
        saveTest,
        deleteTest,
        loadTests,
        // Exam Pattern Builder Additions
        patterns,
        savePattern,
        deletePattern,
        loadPatterns,
        duplicatePattern,
        // Data Interpretation Builder Additions
        diSets,
        saveDISet,
        deleteDISet,
        loadDISets
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
};
