import { useAppContext } from "@/lib/app-context";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check, X, AlertTriangle, FileText, Target } from "lucide-react";

export function ApproverView() {
  const { submissions, reviewSubmission, users, goals, currentUser } = useAppContext();
  
  const pendingSubmissions = submissions.filter(s => s.status === "pending");

  // Only Dave Director (Director role) can approve
  if (currentUser?.role !== "director") {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-muted-foreground bg-muted/30 rounded-xl border border-dashed">
        <AlertTriangle className="w-12 h-12 mb-4 opacity-50" />
        <p className="text-lg font-medium">Access Denied</p>
        <p>Only the Director can approve submissions.</p>
      </div>
    );
  }

  const getReporterName = (id: string) => users.find(u => u.id === id)?.name || "Unknown";
  const getAssociateName = (id: string) => users.find(u => u.id === id)?.name || "Unknown";
  const getGoalTitle = (id?: string) => goals.find(g => g.id === id)?.title || "General";

  return (
    <div className="space-y-6 animate-in-up">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight">Pending Approvals</h2>
        <div className="px-3 py-1 bg-secondary rounded-full text-sm font-medium">
            {pendingSubmissions.length} Request{pendingSubmissions.length !== 1 && 's'}
        </div>
      </div>

      {pendingSubmissions.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-muted-foreground bg-muted/30 rounded-xl border border-dashed">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
                <Check className="w-8 h-8 opacity-50" />
            </div>
            <p className="text-lg font-medium">All caught up!</p>
            <p>No pending tasks to review.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {pendingSubmissions.map((sub) => (
            <Card key={sub.id} className={`border-l-4 ${sub.type === 'failure_report' ? 'border-l-red-500' : 'border-l-blue-500'}`}>
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start mb-2">
                    <span className={`text-xs font-bold px-2 py-1 rounded uppercase tracking-wider ${
                        sub.type === 'failure_report' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
                    }`}>
                        {sub.type === 'failure_report' ? 'Incident' : 'Task'}
                    </span>
                    <span className="text-xs text-muted-foreground">{new Date(sub.timestamp).toLocaleTimeString()}</span>
                </div>
                <CardTitle className="text-base leading-tight">{sub.taskTitle}</CardTitle>
                <CardDescription>
                    Associate: <span className="font-medium text-foreground">{getAssociateName(sub.associateId)}</span>
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 mb-6">
                    {sub.goalId && (
                        <div className="flex items-center gap-2 text-xs text-muted-foreground bg-slate-50 p-2 rounded">
                            <Target className="w-3 h-3" />
                            Goal: {getGoalTitle(sub.goalId)}
                        </div>
                    )}
                    <div className="text-sm text-muted-foreground">
                        Reported by: {getReporterName(sub.reporterId)}
                        <br />
                        Impact: <span className={sub.pointsDelta > 0 ? "text-green-600 font-bold" : sub.pointsDelta < 0 ? "text-red-600 font-bold" : "text-slate-600 font-bold"}>
                            {sub.isCustomTask 
                              ? `+${sub.pointsDelta} Runs` 
                              : sub.pointsDelta < 0 
                                ? `${sub.pointsDelta} Wicket` 
                                : "No change"}
                        </span>
                        {sub.completionStatus && (
                            <span className={`block mt-1 font-medium ${sub.completionStatus === 'complete' ? 'text-green-600' : 'text-amber-600'}`}>
                                Status: {sub.completionStatus === 'complete' ? 'Completed' : 'Incomplete'}
                            </span>
                        )}
                    </div>
                </div>
                <div className="flex gap-3">
                    <Button 
                        className="flex-1 bg-green-600 hover:bg-green-700" 
                        onClick={() => reviewSubmission(sub.id, true)}
                    >
                        <Check className="w-4 h-4 mr-2" />
                        Approve
                    </Button>
                    <Button 
                        variant="outline" 
                        className="flex-1 hover:bg-red-50 hover:text-red-600 border-red-200"
                        onClick={() => reviewSubmission(sub.id, false)}
                    >
                        <X className="w-4 h-4 mr-2" />
                        Reject
                    </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
