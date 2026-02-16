import { useAppContext } from "@/lib/app-context";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { AdminView } from "@/components/views/admin-view";
import { AssociateView } from "@/components/views/associate-view";
import { ApproverView } from "@/components/views/approver-view";
import { ManagerView } from "@/components/views/manager-view";
import { useLocation } from "wouter";
import { useEffect } from "react";

export default function Dashboard() {
  const { currentUser } = useAppContext();
  const [_, setLocation] = useLocation();

  useEffect(() => {
    if (!currentUser) {
      setLocation("/");
    }
  }, [currentUser, setLocation]);

  if (!currentUser) return null;

  return (
    <DashboardLayout>
      {currentUser.role === "admin" && <AdminView />}
      {currentUser.role === "associate" && <AssociateView />}
      {(currentUser.role === "manager" || currentUser.id === "4") && <ApproverView />}
      {(currentUser.role === "manager" || currentUser.id === "3") && <ManagerView />}
    </DashboardLayout>
  );
}
