import React, { createContext, useContext, useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";

// Types
export type Role = "admin" | "associate" | "approver" | "manager";

export interface User {
  id: string;
  name: string;
  role: Role;
  points: number;
  avatar?: string;
}

export interface Goal {
  id: string;
  title: string;
  description: string;
}

export interface Task {
  id: string;
  goalId: string;
  title: string;
  points: number;
  isCustom?: boolean;
}

export type SubmissionStatus = "pending" | "approved" | "rejected";
export type SubmissionType = "completion" | "failure_report";

export interface Submission {
  id: string;
  taskId?: string; // For completion
  taskTitle: string; // For both (snapshot or custom)
  goalId?: string; // Add goal context
  associateId: string;
  reporterId: string; // Who submitted it (Associate or Manager)
  status: SubmissionStatus;
  type: SubmissionType;
  timestamp: number;
  pointsDelta: number; // +5 or -5 (snapshot)
  completionStatus?: "complete" | "incomplete";
}

interface AppContextType {
  currentUser: User | null;
  users: User[];
  goals: Goal[];
  tasks: Task[];
  submissions: Submission[];
  login: (userId: string) => void;
  logout: () => void;
  addUser: (name: string, role: Role) => void;
  addTask: (title: string, goalId?: string) => void;
  submitTaskCompletion: (taskId: string, status?: "complete" | "incomplete") => void;
  submitFailureReport: (associateId: string, description: string, isPositive: boolean) => void;
  reviewSubmission: (submissionId: string, approved: boolean) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Mock Initial Data
const INITIAL_USERS: User[] = [
  { id: "1", name: "Alice Admin", role: "admin", points: 0, avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Alice" },
  { id: "2", name: "Bob Builder", role: "associate", points: 10, avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Bob" },
  { id: "3", name: "Charlie Check", role: "approver", points: 0, avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Charlie" },
  { id: "4", name: "Dave Director", role: "manager", points: 0, avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Dave" },
  { id: "5", name: "Eve Employee", role: "associate", points: 25, avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Eve" },
];

const INITIAL_GOALS: Goal[] = [
  { id: "g1", title: "Professional Development", description: "Enhance skills and certifications" },
  { id: "g2", title: "Project Delivery", description: "Timely and high-quality project execution" },
  { id: "g3", title: "Team Collaboration", description: "Contributing to team success and culture" },
];

const INITIAL_TASKS: Task[] = [
  // Goal 1 Tasks
  { id: "t1-1", goalId: "g1", title: "Complete Advanced React Course", points: 5 },
  { id: "t1-2", goalId: "g1", title: "Attend 2 Tech Workshops", points: 5 },
  { id: "t1-3", goalId: "g1", title: "Read 'Clean Code'", points: 5 },
  // Goal 2 Tasks
  { id: "t2-1", goalId: "g2", title: "Submit Module A on time", points: 5 },
  { id: "t2-2", goalId: "g2", title: "Zero bugs in QA release", points: 5 },
  { id: "t2-3", goalId: "g2", title: "Document API endpoints", points: 5 },
  // Goal 3 Tasks
  { id: "t3-1", goalId: "g3", title: "Mentor a junior developer", points: 5 },
  { id: "t3-2", goalId: "g3", title: "Organize team lunch", points: 5 },
  { id: "t3-3", goalId: "g3", title: "Present at weekly sync", points: 5 },
];

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [goals, setGoals] = useState<Goal[]>(INITIAL_GOALS);
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const { toast } = useToast();

  const login = (userId: string) => {
    const user = users.find((u) => u.id === userId);
    if (user) setCurrentUser(user);
  };

  const logout = () => setCurrentUser(null);

  const addUser = (name: string, role: Role) => {
    const newUser: User = {
      id: Math.random().toString(36).substr(2, 9),
      name,
      role,
      points: 0,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`,
    };
    setUsers([...users, newUser]);
    toast({ title: "User Added", description: `${name} has been added as ${role}.` });
  };

  const addTask = (title: string, goalId?: string) => {
    const targetGoalId = goalId || goals[0].id; // Default to first goal if none specified
    const newTask: Task = {
      id: Math.random().toString(36).substr(2, 9),
      goalId: targetGoalId,
      title,
      points: 5,
      isCustom: true,
    };
    setTasks([...tasks, newTask]);
    const goalTitle = goals.find(g => g.id === targetGoalId)?.title;
    toast({ title: "Task Created", description: `Added to goal: ${goalTitle}` });
  };

  const submitTaskCompletion = (taskId: string, completionStatus: "complete" | "incomplete" = "complete") => {
    if (!currentUser || currentUser.role !== "associate") return;
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;

    // Check if already submitted
    const existing = submissions.find(s => s.taskId === taskId && s.associateId === currentUser.id && s.status !== 'rejected');
    if (existing) {
        toast({ title: "Already Submitted", description: "This task is already pending or approved.", variant: "destructive" });
        return;
    }

    const newSubmission: Submission = {
      id: Math.random().toString(36).substr(2, 9),
      taskId: task.id,
      taskTitle: task.title,
      goalId: task.goalId,
      associateId: currentUser.id,
      reporterId: currentUser.id,
      status: "pending",
      type: "completion",
      timestamp: Date.now(),
      pointsDelta: completionStatus === "complete" ? 5 : 0,
      completionStatus,
    };
    setSubmissions(prev => [newSubmission, ...prev]);
    toast({ title: "Submitted", description: `Task marked as ${completionStatus}.` });
  };

  const submitFailureReport = (associateId: string, description: string, isPositive: boolean) => {
    if (!currentUser || currentUser.role !== "manager") return;

    const newSubmission: Submission = {
      id: Math.random().toString(36).substr(2, 9),
      taskTitle: description, // Custom description for report
      associateId: associateId,
      reporterId: currentUser.id,
      status: "pending",
      type: "failure_report",
      timestamp: Date.now(),
      pointsDelta: isPositive ? 5 : -5,
    };
    setSubmissions([newSubmission, ...submissions]);
    toast({ title: "Report Submitted", description: "Report sent to approver." });
  };

  const reviewSubmission = (submissionId: string, approved: boolean) => {
    setSubmissions((prev) =>
      prev.map((sub) => {
        if (sub.id !== submissionId) return sub;
        return { ...sub, status: approved ? "approved" : "rejected" };
      })
    );

    if (approved) {
      const submission = submissions.find((s) => s.id === submissionId);
      if (submission) {
        setUsers((prevUsers) =>
          prevUsers.map((u) => {
            if (u.id === submission.associateId) {
              return { ...u, points: u.points + submission.pointsDelta };
            }
            return u;
          })
        );
        
        const associate = users.find(u => u.id === submission.associateId);
        toast({ 
          title: "Approved", 
          description: `${associate?.name} received ${submission.pointsDelta > 0 ? '+' : ''}${submission.pointsDelta} points.` 
        });
      }
    } else {
        toast({ title: "Rejected", description: "Submission was rejected." });
    }
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        users,
        goals,
        tasks,
        submissions,
        login,
        logout,
        addUser,
        addTask,
        submitTaskCompletion,
        submitFailureReport,
        reviewSubmission,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useAppContext must be used within an AppProvider");
  }
  return context;
}
