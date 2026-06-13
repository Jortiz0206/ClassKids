import { useState, useEffect } from "react";
import { Users, GraduationCap, BookOpen, AlertTriangle, Bell, Search } from "lucide-react";
import StatCard from "../components/StatCard";
import AlertsPanel from "../components/AlertsPanel";
import PerformanceChart from "../components/PerformanceChart";
import RecentStudents from "../components/RecentStudents";
import { supabase } from "@/integrations/supabase/client";

const Dashboard = () => {
  const [stats, setStats] = useState({ grupos: 0, estudiantes: 0, actividades: 0, alertas: 0 });

  useEffect(() => {
    const fetchStats = async () => {
      const [g, e, a, al] = await Promise.all([
        supabase.from("grupos").select("id", { count: "exact", head: true }),
        supabase.from("estudiantes").select("id", { count: "exact", head: true }),
        supabase.from("actividades").select("id", { count: "exact", head: true }),
        supabase.from("alertas").select("id", { count: "exact", head: true }).eq("estado", "active"),
      ]);
      setStats({
        grupos: g.count || 0,
        estudiantes: e.count || 0,
        actividades: a.count || 0,
        alertas: al.count || 0,
      });
    };
    fetchStats();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Resumen del rendimiento académico</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input type="text" placeholder="Buscar estudiante..." className="pl-9 pr-4 py-2 text-sm bg-card border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring/20 focus:border-primary transition-all w-[240px]" />
          </div>
          <button className="relative p-2 rounded-lg bg-card border border-border hover:bg-secondary transition-colors">
            <Bell className="w-5 h-5 text-muted-foreground" />
            {stats.alertas > 0 && <span className="absolute -top-1 -right-1 w-4 h-4 bg-destructive rounded-full text-[10px] text-destructive-foreground font-bold flex items-center justify-center">{stats.alertas}</span>}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Users} label="Total Grupos" value={stats.grupos} change="" changeType="positive" variant="primary" />
        <StatCard icon={GraduationCap} label="Estudiantes" value={stats.estudiantes} change="" changeType="positive" variant="default" />
        <StatCard icon={BookOpen} label="Actividades" value={stats.actividades} change="" changeType="neutral" variant="default" />
        <StatCard icon={AlertTriangle} label="Alertas Activas" value={stats.alertas} change="" changeType="negative" variant="warning" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        <div className="lg:col-span-3"><PerformanceChart /></div>
        <div className="lg:col-span-2"><AlertsPanel /></div>
      </div>

      <RecentStudents />
    </div>
  );
};

export default Dashboard;
