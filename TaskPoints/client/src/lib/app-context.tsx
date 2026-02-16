import React, { createContext, useContext, useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";

// Types
export type Role = "admin" | "associate" | "approver" | "manager";

export interface User {
  id: string;
  name: string;
  role: Role;
  runs: number;
  wickets: number;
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
  pointsDelta: number; // +10 runs for custom tasks, -1 wicket for incomplete core tasks
  completionStatus?: "complete" | "incomplete";
  isCustomTask?: boolean; // Custom tasks give runs, core tasks affect wickets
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
  { id: "1", name: "Alice Admin", role: "admin", runs: 0, wickets: 0, avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Alice" },
  { id: "2", name: "Bob Builder", role: "associate", runs: 0, wickets: 9, avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Bob" },
  { id: "3", name: "Charlie Check", role: "approver", runs: 0, wickets: 0, avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Charlie" },
  { id: "4", name: "Dave Director", role: "manager", runs: 0, wickets: 0, avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Dave" },
  { id: "5", name: "Eve Employee", role: "associate", runs: 0, wickets: 9, avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Eve" },
  { id: "6", name: "Frank Farmer", role: "associate", runs: 0, wickets: 9, avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Frank" },
  { id: "7", name: "Grace Green", role: "associate", runs: 0, wickets: 9, avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Grace" },
  { id: "8", name: "Hank Hill", role: "associate", runs: 0, wickets: 9, avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Hank" },
  { id: "9", name: "Ivy Iris", role: "associate", runs: 0, wickets: 9, avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Ivy" },
  { id: "10", name: "Jack Jones", role: "associate", runs: 0, wickets: 9, avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Jack" },
  { id: "11", name: "Kelly King", role: "associate", runs: 0, wickets: 9, avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Kelly" },
  { id: "12", name: "Leo Lion", role: "associate", runs: 0, wickets: 9, avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Leo" },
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
    if (user) {
      // Dave Director (id: 4) should be manager role to approve
      // Charlie Check (id: 3) should be manager role to submit/create
      const activeUser = { ...user };
      if (user.id === "4") activeUser.role = "manager";
      if (user.id === "3") activeUser.role = "manager";
      setCurrentUser(activeUser);
    }
  };

  const logout = () => setCurrentUser(null);

  const addUser = (name: string, role: Role) => {
    const coreTaskCount = INITIAL_TASKS.filter(t => !t.isCustom).length;
    const newUser: User = {
      id: Math.random().toString(36).substr(2, 9),
      name,
      role,
      runs: 0,
      wickets: role === "associate" ? coreTaskCount : 0,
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
      pointsDelta: task.isCustom ? 10 : (completionStatus === "incomplete" ? -1 : 0),
      completionStatus,
      isCustomTask: task.isCustom,
    };
    setSubmissions(prev => [newSubmission, ...prev]);
    toast({ title: "Submitted", description: `Task marked as ${completionStatus}.` });
  };

  const submitFailureReport = (associateId: string, description: string, isPositive: boolean) => {
    if (!currentUser || (currentUser.role !== "manager" && currentUser.id !== "3")) return;

    const newSubmission: Submission = {
      id: Math.random().toString(36).substr(2, 9),
      taskTitle: description, // Custom description for report
      associateId: associateId,
      reporterId: currentUser.id,
      status: "pending",
      type: "failure_report",
      timestamp: Date.now(),
      pointsDelta: isPositive ? 10 : -10,
      isCustomTask: true, // Manager reports affect Runs
    };
    setSubmissions(prev => [newSubmission, ...prev]);
    toast({ title: "Report Submitted", description: "Report sent to Dave Director for approval." });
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
              if (submission.isCustomTask) {
                return { ...u, runs: u.runs + submission.pointsDelta };
              } else {
                return { ...u, wickets: Math.max(0, u.wickets + submission.pointsDelta) };
              }
            }
            return u;
          })
        );
        
        const associate = users.find(u => u.id === submission.associateId);
        if (submission.isCustomTask) {
          toast({ 
            title: "Approved", 
            description: `${associate?.name} earned +${submission.pointsDelta} Runs!` 
          });
        } else if (submission.pointsDelta < 0) {
          toast({ 
            title: "Approved", 
            description: `${associate?.name} lost ${Math.abs(submission.pointsDelta)} Wicket(s).` 
          });
        } else {
          toast({ 
            title: "Approved", 
            description: `Task approved for ${associate?.name}.` 
          });
        }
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
