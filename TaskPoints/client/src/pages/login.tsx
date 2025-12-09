import { useAppContext, User } from "@/lib/app-context";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import bgImage from "@assets/generated_images/abstract_corporate_geometric_background_in_blue_and_white.png";

export default function Login() {
  const { users, login } = useAppContext();
  const [_, setLocation] = useLocation();

  const handleLogin = (userId: string) => {
    login(userId);
    setLocation("/dashboard");
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative bg-slate-50">
        {/* Background Image Layer */}
        <div 
            className="absolute inset-0 z-0 opacity-40"
            style={{
                backgroundImage: `url(${bgImage})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
            }}
        />
        
        <div className="max-w-4xl w-full z-10 grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="flex flex-col justify-center space-y-6 p-4">
                <div className="space-y-2">
                    <h1 className="text-4xl font-bold tracking-tighter text-slate-900 font-heading">Task Reward System</h1>
                    <p className="text-slate-600 text-lg">Gamify your team's productivity. Track tasks, earn points, and celebrate success.</p>
                </div>
            </div>

            <Card className="glass-panel border-0 shadow-2xl">
                <CardHeader>
                    <CardTitle>Select Role Demo</CardTitle>
                    <CardDescription>Choose a user profile to simulate the experience.</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-3">
                    {users.map((user) => (
                        <Button
                            key={user.id}
                            variant="outline"
                            className="h-auto py-4 justify-start gap-4 border-slate-200 hover:bg-slate-50 hover:border-primary/50 transition-all"
                            onClick={() => handleLogin(user.id)}
                        >
                            <img 
                                src={user.avatar} 
                                alt={user.name} 
                                className="w-10 h-10 rounded-full bg-slate-100"
                            />
                            <div className="text-left">
                                <div className="font-semibold text-slate-900">{user.name}</div>
                                <div className={`text-xs font-medium px-2 py-0.5 rounded-full w-fit mt-1 capitalize ${
                                    user.role === 'admin' ? 'bg-purple-100 text-purple-700' :
                                    user.role === 'manager' ? 'bg-amber-100 text-amber-700' :
                                    user.role === 'approver' ? 'bg-teal-100 text-teal-700' :
                                    'bg-blue-100 text-blue-700'
                                }`}>
                                    {user.role}
                                </div>
                            </div>
                        </Button>
                    ))}
                </CardContent>
            </Card>
        </div>
    </div>
  );
}
