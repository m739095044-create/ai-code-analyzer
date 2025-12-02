import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Code analysis records table
 * Stores all code analysis submissions and results
 */
export const codeAnalyses = mysqlTable("code_analyses", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  language: varchar("language", { length: 50 }).notNull(),
  code: text("code").notNull(),
  analysisResult: text("analysisResult").notNull(), // JSON string containing full analysis
  qualityScore: int("qualityScore").notNull(), // 0-100
  issuesCount: int("issuesCount").default(0).notNull(),
  securityIssuesCount: int("securityIssuesCount").default(0).notNull(),
  performanceIssuesCount: int("performanceIssuesCount").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type CodeAnalysis = typeof codeAnalyses.$inferSelect;
export type InsertCodeAnalysis = typeof codeAnalyses.$inferInsert;

/**
 * User preferences and settings
 */
export const userSettings = mysqlTable("user_settings", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  defaultLanguage: varchar("defaultLanguage", { length: 50 }).default("javascript"),
  autoAnalyze: boolean("autoAnalyze").default(false),
  qualityThreshold: int("qualityThreshold").default(70), // Minimum acceptable quality score
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type UserSettings = typeof userSettings.$inferSelect;
export type InsertUserSettings = typeof userSettings.$inferInsert;
