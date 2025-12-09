import { useAppContext } from "@/lib/app-context";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { LogOut, LayoutDashboard, User as UserIcon } from "lucide-react";

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { currentUser, logout } = useAppContext();

  if (!currentUser) return null;

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white dark:bg-slate-900 border-r border-border hidden md:flex flex-col">
        <div className="p-6 border-b border-border">
          <div className="flex items-center gap-2 text-primary font-bold text-xl font-heading">
            <div className="w-8 h-8 rounded-lg bg-primary text-white flex items-center justify-center">
              T
            </div>
            TaskReward
          </div>
        </div>

        <div className="p-4 flex-1">
          <div className="space-y-1">
            <Button variant="ghost" className="w-full justify-start gap-2 font-medium">
              <LayoutDashboard className="w-4 h-4" />
              Dashboard
            </Button>
            {/* Add more nav items here if needed */}
          </div>
        </div>

        <div className="p-4 border-t border-border">
          <div className="flex items-center gap-3 mb-4 px-2">
            <img 
              src={currentUser.avatar} 
              alt={currentUser.name} 
              className="w-10 h-10 rounded-full bg-secondary"
            />
            <div className="overflow-hidden">
              <p className="font-medium text-sm truncate">{currentUser.name}</p>
              <p className="text-xs text-muted-foreground capitalize">{currentUser.role}</p>
            </div>
          </div>
          <Button variant="outline" className="w-full gap-2" onClick={logout}>
            <LogOut className="w-4 h-4" />
            Sign Out
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="h-16 border-b border-border flex items-center justify-between px-6 bg-white/50 backdrop-blur-sm md:bg-transparent">
          <h1 className="text-xl font-semibold capitalize font-heading">
            {currentUser.role} Portal
          </h1>
          <div className="md:hidden">
             {/* Mobile Menu Trigger would go here */}
          </div>
        </header>
        <ScrollArea className="flex-1 p-6">
          <div className="max-w-5xl mx-auto space-y-8 pb-10">
            {children}
          </div>
        </ScrollArea>
      </main>
    </div>
  );
}
