import { useAppContext } from "@/lib/app-context";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { Plus, Trophy, Users } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

export function AdminView() {
  const { users, addUser, addTask } = useAppContext();
  const [newUserName, setNewUserName] = useState("");
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newUserRole, setNewUserRole] = useState<string>("associate");
  const [isUserDialogOpen, setIsUserDialogOpen] = useState(false);
  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false);

  const handleAddUser = () => {
    if (newUserName) {
      addUser(newUserName, newUserRole as any);
      setNewUserName("");
      setIsUserDialogOpen(false);
    }
  };
  
  const handleAddTask = () => {
    if (newTaskTitle) {
      addTask(newTaskTitle);
      setNewTaskTitle("");
      setIsTaskDialogOpen(false);
    }
  };

  const associates = users.filter(u => u.role === "associate").sort((a, b) => b.runs - a.runs);

  return (
    <div className="space-y-6 animate-in-up">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{users.length}</div>
            </CardContent>
        </Card>
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Top Performer</CardTitle>
              <Trophy className="h-4 w-4 text-amber-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{associates[0]?.name || "N/A"}</div>
              <p className="text-xs text-muted-foreground">{associates[0]?.points || 0} Points</p>
            </CardContent>
        </Card>
      </div>

      {/* User Management */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>User Management</CardTitle>
            <CardDescription>Manage system access and view roles.</CardDescription>
          </div>
          <div className="flex gap-2">
            <Dialog open={isTaskDialogOpen} onOpenChange={setIsTaskDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" className="gap-2">
                  <Plus className="w-4 h-4" />
                  Add Task
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add New Task</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label>Task Title</Label>
                    <Input 
                      placeholder="Enter task title" 
                      value={newTaskTitle} 
                      onChange={(e) => setNewTaskTitle(e.target.value)} 
                    />
                  </div>
                  <Button onClick={handleAddTask} className="w-full">Create Task</Button>
                </div>
              </DialogContent>
            </Dialog>

            <Dialog open={isUserDialogOpen} onOpenChange={setIsUserDialogOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2">
                  <Plus className="w-4 h-4" />
                  Add User
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add New User</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label>Name</Label>
                    <Input 
                      placeholder="Enter full name" 
                      value={newUserName} 
                      onChange={(e) => setNewUserName(e.target.value)} 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Role</Label>
                    <Select value={newUserRole} onValueChange={setNewUserRole}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="associate">Associate</SelectItem>
                        <SelectItem value="manager">Manager</SelectItem>
                        <SelectItem value="approver">Approver</SelectItem>
                        <SelectItem value="admin">Admin</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button onClick={handleAddUser} className="w-full">Create User</Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Role</TableHead>
                <TableHead className="text-right">Points</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell className="font-medium flex items-center gap-3">
                    <img src={user.avatar} alt="" className="w-8 h-8 rounded-full bg-muted" />
                    {user.name}
                  </TableCell>
                  <TableCell className="capitalize">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium border ${
                      user.role === 'admin' ? 'bg-purple-50 text-purple-700 border-purple-200' :
                      user.role === 'manager' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                      user.role === 'approver' ? 'bg-teal-50 text-teal-700 border-teal-200' :
                      'bg-blue-50 text-blue-700 border-blue-200'
                    }`}>
                      {user.role}
                    </span>
                  </TableCell>
                  <TableCell className="text-right font-mono">
                    {user.role === 'associate' ? (
                      <div className="flex flex-col items-end">
                        <span className="text-xs text-blue-600 font-bold">{user.runs} Runs</span>
                        <span className="text-xs text-red-600 font-bold">{user.wickets} Wickets</span>
                      </div>
                    ) : '-'}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
