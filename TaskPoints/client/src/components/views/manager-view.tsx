import { useAppContext } from "@/lib/app-context";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useState } from "react";
import { AlertTriangle, ThumbsUp, ThumbsDown } from "lucide-react";

export function ManagerView() {
  const { users, submitFailureReport } = useAppContext();
  const [selectedAssociate, setSelectedAssociate] = useState("");
  const [description, setDescription] = useState("");
  const [feedbackType, setFeedbackType] = useState<"positive" | "negative">("negative");

  const associates = users.filter(u => u.role === "associate");

  const handleSubmit = () => {
    if (selectedAssociate && description) {
        submitFailureReport(selectedAssociate, description, feedbackType === "positive");
        setDescription("");
        setSelectedAssociate("");
        setFeedbackType("negative");
    }
  };

  const isPositive = feedbackType === "positive";

  return (
    <div className="max-w-2xl mx-auto animate-in-up">
      <Card className={`shadow-lg border-t-4 ${isPositive ? 'border-t-green-500' : 'border-t-red-500'}`}>
        <CardHeader className={`${isPositive ? 'bg-green-50/50' : 'bg-red-50/50'} border-b ${isPositive ? 'border-green-100' : 'border-red-100'}`}>
          <div className={`flex items-center gap-3 ${isPositive ? 'text-green-700' : 'text-red-700'}`}>
            <div className={`p-2 rounded-lg ${isPositive ? 'bg-green-100' : 'bg-red-100'}`}>
                {isPositive ? <ThumbsUp className="w-5 h-5" /> : <ThumbsDown className="w-5 h-5" />}
            </div>
            <div>
                <CardTitle>Submit Performance Report</CardTitle>
                <CardDescription className={isPositive ? 'text-green-600/80' : 'text-red-600/80'}>
                  {isPositive ? "Recognize good performance." : "Report an incident or failure."}
                </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6 pt-6">
          <div className="space-y-3">
            <Label>Feedback Type</Label>
            <RadioGroup 
              defaultValue="negative" 
              value={feedbackType} 
              onValueChange={(v) => setFeedbackType(v as "positive" | "negative")}
              className="flex gap-4"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="negative" id="negative" />
                <Label htmlFor="negative" className="cursor-pointer">Negative (-10 Runs)</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="positive" id="positive" />
                <Label htmlFor="positive" className="cursor-pointer">Positive (+10 Runs)</Label>
              </div>
            </RadioGroup>
          </div>

          <div className="space-y-2">
            <Label>Select Associate</Label>
            <Select value={selectedAssociate} onValueChange={setSelectedAssociate}>
              <SelectTrigger>
                <SelectValue placeholder="Choose an associate..." />
              </SelectTrigger>
              <SelectContent>
                {associates.map((user) => (
                  <SelectItem key={user.id} value={user.id}>
                    {user.name} (Runs: {user.runs}, Wickets: {user.wickets})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea 
                placeholder={isPositive ? "Describe the achievement..." : "Describe the failed task or incident..."}
                className="min-h-[120px]"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
                If approved, this will {isPositive ? "add" : "deduct"} 10 Runs {isPositive ? "to" : "from"} the associate's score.
            </p>
          </div>

          <Button 
            className={`w-full text-white ${isPositive ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'}`}
            disabled={!selectedAssociate || !description}
            onClick={handleSubmit}
          >
            Submit Report
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
