import { ReactNode } from "react";
import AppSidebar from "../components/AppSidebar";
import { useSidebar } from "@/contexts/SidebarContext";

const AppLayout = ({ children }: { children: ReactNode }) => {
  const { collapsed } = useSidebar();
  return (
    <div className="min-h-screen bg-background">
      <AppSidebar />
      <main className={`transition-all duration-300 p-6 lg:p-8 ${collapsed ? "ml-[72px]" : "ml-[260px]"}`}>
        {children}
      </main>
    </div>
  );
};

export default AppLayout;
