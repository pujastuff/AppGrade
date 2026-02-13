import { pgTable, text, varchar, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey(),
  name: text("name").notNull(),
  role: text("role").notNull(),
  runs: integer("runs").notNull().default(0),
  wickets: integer("wickets").notNull().default(0),
  avatar: text("avatar"),
});

export const goals = pgTable("goals", {
  id: varchar("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
});

export const tasks = pgTable("tasks", {
  id: varchar("id").primaryKey(),
  goalId: varchar("goalId").references(() => goals.id),
  title: text("title").notNull(),
  points: integer("points").notNull(),
  isCustom: boolean("isCustom").default(false),
});

export const submissions = pgTable("submissions", {
  id: varchar("id").primaryKey(),
  taskId: varchar("taskId").references(() => tasks.id),
  taskTitle: text("taskTitle").notNull(),
  goalId: varchar("goalId").references(() => goals.id),
  associateId: varchar("associateId").references(() => users.id),
  reporterId: varchar("reporterId").references(() => users.id),
  status: text("status").notNull(), // pending, approved, rejected
  type: text("type").notNull(), // completion, failure_report
  timestamp: timestamp("timestamp").notNull().defaultNow(),
  pointsDelta: integer("pointsDelta").notNull(),
  completionStatus: text("completionStatus"), // complete, incomplete
  isCustomTask: boolean("isCustomTask").default(false),
});

export const insertUserSchema = createInsertSchema(users);
export const insertGoalSchema = createInsertSchema(goals);
export const insertTaskSchema = createInsertSchema(tasks);
export const insertSubmissionSchema = createInsertSchema(submissions);

export type User = typeof users.$inferSelect;
export type Goal = typeof goals.$inferSelect;
export type Task = typeof tasks.$inferSelect;
export type Submission = typeof submissions.$inferSelect;
