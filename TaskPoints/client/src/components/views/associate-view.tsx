import { useAppContext } from "@/lib/app-context";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Target, CheckCircle2, Clock, AlertCircle } from "lucide-react";
import { useState } from "react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

export function AssociateView() {
  const { currentUser, goals, tasks, submissions, submitTaskCompletion, addTask } = useAppContext();
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [activeGoalId, setActiveGoalId] = useState<string | null>(null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [taskSelections, setTaskSelections] = useState<Record<string, "complete" | "incomplete">>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const getTaskStatus = (taskId: string) => {
    const sub = submissions
      .filter(s => s.taskId === taskId && s.associateId === currentUser?.id)
      .sort((a, b) => b.timestamp - a.timestamp)[0];
    
    if (!sub) return "none";
    return sub.status;
  };

  const handleAddTask = () => {
    if (newTaskTitle && activeGoalId) {
      addTask(newTaskTitle, activeGoalId);
      setNewTaskTitle("");
      setIsAddOpen(false);
    }
  };

  const openAddTask = (goalId: string) => {
    setActiveGoalId(goalId);
    setIsAddOpen(true);
  };

  const handleSelectionChange = (taskId: string, value: "complete" | "incomplete") => {
    setTaskSelections(prev => ({ ...prev, [taskId]: value }));
  };

  const handleFinalSubmission = async () => {
    setIsSubmitting(true);
    
    // Submit ALL tasks for approval
    for (const task of tasks) {
        const currentStatus = getTaskStatus(task.id);
        // Only submit if not already pending/approved
        if (currentStatus === "none" || currentStatus === "rejected") {
            // Get the selection status, default to "incomplete" if not selected
            const status = taskSelections[task.id] || "incomplete";
            submitTaskCompletion(task.id, status);
        }
    }
    
    setTimeout(() => setIsSubmitting(false), 1000);
  };

  // Calculate if all tasks have a selection
  const allTasksSelected = tasks.filter(t => !t.isCustom).every(task => {
      const status = getTaskStatus(task.id);
      // If already submitted, it counts as selected (handled)
      if (status !== 'none') return true;
      // Otherwise must be in local state
      return taskSelections[task.id] !== undefined;
  });

  return (
    <div className="space-y-6 animate-in-up">
      {/* Runs & Wickets Banner */}
      <div className="bg-gradient-to-r from-primary to-blue-600 rounded-2xl p-8 text-white shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-40 h-40 bg-white opacity-10 rounded-full blur-3xl"></div>
        <div className="relative z-10 flex items-end justify-between">
          <div className="flex gap-8">
            <div>
              <h2 className="text-lg opacity-90 font-medium">Runs</h2>
              <div className="text-5xl font-bold font-heading mt-2">{currentUser?.runs || 0}</div>
              <p className="text-sm opacity-75 mt-2">From Custom Tasks</p>
            </div>
            <div>
              <h2 className="text-lg opacity-90 font-medium">Wickets</h2>
              <div className="text-5xl font-bold font-heading mt-2">{currentUser?.wickets || 0}</div>
              <p className="text-sm opacity-75 mt-2">Remaining</p>
            </div>
          </div>
          <div className="text-right hidden sm:block">
            <div className="text-3xl font-bold">{goals.length}</div>
            <div className="text-sm opacity-75">Active Goals</div>
          </div>
        </div>
      </div>

      <div className="grid gap-6">
        <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold tracking-tight">Your Goals</h2>
        </div>

        <div className="grid grid-cols-1 gap-6 pb-20">
            {/* Approved Manager Reports */}
            {submissions.filter(s => s.associateId === currentUser?.id && s.type === 'failure_report' && s.status === 'approved').map(sub => (
              <Card key={sub.id} className={`border-l-4 ${sub.pointsDelta > 0 ? 'border-l-green-500' : 'border-l-red-500'}`}>
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start">
                    <span className={`text-xs font-bold px-2 py-1 rounded uppercase tracking-wider ${
                      sub.pointsDelta > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {sub.pointsDelta > 0 ? 'Performance Recognition' : 'Incident Report'}
                    </span>
                    <span className="text-xs text-muted-foreground">{new Date(sub.timestamp).toLocaleDateString()}</span>
                  </div>
                  <CardTitle className="text-base mt-2">{sub.taskTitle}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className={`text-sm font-bold ${sub.pointsDelta > 0 ? 'text-green-600' : 'text-red-600'}`}>
                    Result: {sub.pointsDelta > 0 ? `+${sub.pointsDelta}` : sub.pointsDelta} Runs
                  </p>
                </CardContent>
              </Card>
            ))}

            {goals.map((goal) => (
                <Card key={goal.id} className="overflow-hidden">
                    <CardHeader className="bg-slate-50 border-b border-slate-100 pb-4">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-white rounded-lg border shadow-sm">
                                <Target className="w-5 h-5 text-primary" />
                            </div>
                            <div>
                                <CardTitle>{goal.title}</CardTitle>
                                <CardDescription>{goal.description}</CardDescription>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="pt-6">
                        <div className="space-y-6">
                            {tasks.filter(t => t.goalId === goal.id).map(task => {
                                const status = getTaskStatus(task.id);
                                const isSubmitted = status !== "none";
                                const isPending = status === "pending";
                                const isApproved = status === "approved";
                                const isRejected = status === "rejected";
                                const isCustom = task.isCustom;
                                
                                return (
                                    <div key={task.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-lg border bg-white hover:bg-slate-50 transition-colors gap-4">
                                        <div className="flex-1">
                                            <Label htmlFor={`task-${task.id}`} className={`text-base font-medium ${isApproved ? 'text-green-700' : ''}`}>
                                                {task.title}
                                            </Label>
                                            <div className="flex items-center gap-2 mt-1">
                                                <span className="text-xs text-muted-foreground font-mono bg-slate-100 px-2 py-0.5 rounded">
                                                    {task.isCustom ? "+10 Runs" : "1 Wicket"}
                                                </span>
                                                {isCustom && <span className="text-xs text-blue-600 bg-blue-50 px-2 py-0.5 rounded font-medium">Custom</span>}
                                                {isApproved && <span className="text-xs text-green-600 flex items-center gap-1"><CheckCircle2 className="w-3 h-3"/> Approved</span>}
                                                {isPending && <span className="text-xs text-amber-600 flex items-center gap-1"><Clock className="w-3 h-3"/> Pending Approval</span>}
                                                {isRejected && <span className="text-xs text-red-600 flex items-center gap-1"><AlertCircle className="w-3 h-3"/> Rejected</span>}
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-4">
                                            {isCustom ? (
                                              /* Custom Tasks: Show Submit Button */
                                              !isSubmitted || isRejected ? (
                                                  <Button 
                                                    size="sm"
                                                    onClick={() => submitTaskCompletion(task.id)}
                                                    variant="default"
                                                    className="bg-primary hover:bg-primary/90"
                                                  >
                                                    Submit
                                                  </Button>
                                              ) : (
                                                <div className="px-4 py-2 bg-slate-100 rounded text-sm text-slate-500 font-medium">
                                                    Submitted
                                                </div>
                                              )
                                            ) : (
                                              /* Core Tasks: Show Radio Buttons */
                                              !isSubmitted || isRejected ? (
                                                  <RadioGroup 
                                                      value={taskSelections[task.id] || ""} 
                                                      onValueChange={(val: "complete" | "incomplete") => handleSelectionChange(task.id, val)}
                                                      className="flex items-center gap-4"
                                                      disabled={isSubmitting}
                                                  >
                                                      <div className="flex items-center space-x-2">
                                                          <RadioGroupItem value="complete" id={`complete-${task.id}`} className="text-green-600 border-green-600" />
                                                          <Label htmlFor={`complete-${task.id}`} className="cursor-pointer">Complete</Label>
                                                      </div>
                                                      <div className="flex items-center space-x-2">
                                                          <RadioGroupItem value="incomplete" id={`incomplete-${task.id}`} className="text-slate-400" />
                                                          <Label htmlFor={`incomplete-${task.id}`} className="cursor-pointer">Incomplete</Label>
                                                      </div>
                                                  </RadioGroup>
                                              ) : (
                                                  <div className="px-4 py-2 bg-slate-100 rounded text-sm text-slate-500 font-medium">
                                                      Submitted
                                                  </div>
                                              )
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                            
                            <Button 
                                variant="outline" 
                                size="sm" 
                                className="w-full border-dashed text-muted-foreground hover:text-primary hover:border-primary/50"
                                onClick={() => openAddTask(goal.id)}
                            >
                                <Plus className="w-4 h-4 mr-2" />
                                Add Task to Goal
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            ))}
        </div>
      </div>

      {/* Sticky Bottom Bar for Final Submission */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-border shadow-[0_-4px_10px_rgba(0,0,0,0.05)] md:pl-64 z-50">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
            <div className="text-sm text-muted-foreground hidden sm:block">
                Please mark all core tasks as Complete or Incomplete before submitting.
            </div>
            <Button 
                size="lg" 
                className="w-full sm:w-auto shadow-lg"
                onClick={handleFinalSubmission}
                disabled={!allTasksSelected || isSubmitting}
            >
                {isSubmitting ? "Submitting..." : "Final Submission"}
            </Button>
        </div>
      </div>

      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Add New Task</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
                <div className="space-y-2">
                    <Label>Task Title</Label>
                    <Input 
                        placeholder="Enter task description" 
                        value={newTaskTitle}
                        onChange={(e) => setNewTaskTitle(e.target.value)}
                    />
                </div>
                <Button onClick={handleAddTask} className="w-full">Create Task</Button>
            </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
