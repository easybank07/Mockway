import { integer, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

// Define the 'users' table.
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  uid: text("uid").notNull().unique(), // Firebase Auth UID
  name: text("name").notNull(),
  email: text("email").notNull(),
  role: text("role").notNull(), // 'student' | 'admin'
  coins: integer("coins").notNull().default(200),
  streak: integer("streak").notNull().default(1),
  badges: text("badges").notNull().default("[]"), // Stringified JSON array of badges
  lastActiveDate: text("last_active_date"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Define the 'bookmarks' table.
export const bookmarks = pgTable("bookmarks", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(), // Firebase UID or local mock UID
  itemId: text("item_id").notNull(), // Ebook, PDF, or blog ID
  createdAt: timestamp("created_at").defaultNow(),
});

// Define the 'purchased_items' table.
export const purchasedItems = pgTable("purchased_items", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(), // Firebase UID or local mock UID
  itemId: text("item_id").notNull(), // Premium Ebook or Premium PDF ID
  createdAt: timestamp("created_at").defaultNow(),
});

// Define the 'test_attempts' table.
export const testAttempts = pgTable("test_attempts", {
  id: serial("id").primaryKey(),
  testId: text("test_id").notNull(),
  testTitle: text("test_title").notNull(),
  studentId: text("student_id").notNull(), // Firebase UID or local mock UID
  studentName: text("student_name").notNull(),
  score: integer("score").notNull(),
  totalMarks: integer("total_marks").notNull(),
  correctAnswers: integer("correct_answers").notNull(),
  wrongAnswers: integer("wrong_answers").notNull(),
  skippedQuestions: integer("skipped_questions").notNull(),
  totalQuestions: integer("total_questions").notNull(),
  timeSpentSeconds: integer("time_spent_seconds").notNull(),
  accuracy: integer("accuracy").notNull(), // e.g. 85 for 85%
  percentile: integer("percentile").notNull().default(100),
  rank: integer("rank").notNull().default(1),
  submittedAt: text("submitted_at").notNull(),
});
