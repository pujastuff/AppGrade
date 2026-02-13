import { users, type User, goals, type Goal, tasks, type Task, submissions, type Submission } from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUsers(): Promise<User[]>;
  getGoals(): Promise<Goal[]>;
  getTasks(): Promise<Task[]>;
  getSubmissions(): Promise<Submission[]>;
  addUser(user: User): Promise<void>;
  addGoal(goal: Goal): Promise<void>;
  addTask(task: Task): Promise<void>;
  addSubmission(submission: Submission): Promise<void>;
  updateUser(id: string, updates: Partial<User>): Promise<void>;
  updateSubmission(id: string, status: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUsers(): Promise<User[]> {
    return await db.select().from(users);
  }

  async getGoals(): Promise<Goal[]> {
    return await db.select().from(goals);
  }

  async getTasks(): Promise<Task[]> {
    return await db.select().from(tasks);
  }

  async getSubmissions(): Promise<Submission[]> {
    return await db.select().from(submissions);
  }

  async addUser(user: User): Promise<void> {
    await db.insert(users).values(user);
  }

  async addGoal(goal: Goal): Promise<void> {
    await db.insert(goals).values(goal);
  }

  async addTask(task: Task): Promise<void> {
    await db.insert(tasks).values(task);
  }

  async addSubmission(submission: Submission): Promise<void> {
    await db.insert(submissions).values(submission);
  }

  async updateUser(id: string, updates: Partial<User>): Promise<void> {
    await db.update(users).set(updates).where(eq(users.id, id));
  }

  async updateSubmission(id: string, status: string): Promise<void> {
    await db.update(submissions).set({ status }).where(eq(submissions.id, id));
  }
}

export const storage = new DatabaseStorage();
