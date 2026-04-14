import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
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

// Session tracking table for analytics
export const sessions = mysqlTable("sessions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId"), // Nullable to support anonymous sessions
  deviceId: varchar("deviceId", { length: 64 }), // Unique device identifier
  deviceColor: varchar("deviceColor", { length: 7 }), // Hex color for device (e.g., #FF5733)
  startTime: timestamp("startTime").defaultNow().notNull(),
  endTime: timestamp("endTime"),
  duration: int("duration"), // Duration in seconds
  platform: varchar("platform", { length: 50 }).default("web").notNull(), // "web", "ios", "android"
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Session = typeof sessions.$inferSelect;
export type InsertSession = typeof sessions.$inferInsert;

// Daily challenge tracking table
export const dailyChallenges = mysqlTable("dailyChallenges", {
  id: int("id").autoincrement().primaryKey(),
  deviceId: varchar("deviceId", { length: 64 }).notNull(), // Anonymous device tracking
  challengeType: varchar("challengeType", { length: 50 }).notNull(), // e.g., "find_trash_type", "catch_count"
  challengeData: text("challengeData").notNull(), // JSON string with challenge details
  targetValue: int("targetValue").notNull(), // e.g., 3 for "catch 3 monsters"
  currentValue: int("currentValue").default(0).notNull(), // Progress toward target
  isCompleted: int("isCompleted").default(0).notNull(), // 0 = not completed, 1 = completed
  bonusXp: int("bonusXp").default(50).notNull(), // XP reward for completing challenge
  dateAssigned: timestamp("dateAssigned").defaultNow().notNull(),
  dateCompleted: timestamp("dateCompleted"), // When challenge was completed
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type DailyChallenge = typeof dailyChallenges.$inferSelect;
export type InsertDailyChallenge = typeof dailyChallenges.$inferInsert;
