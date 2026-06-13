import { useState, useEffect } from "react";
import { AlertTriangle, Clock, TrendingDown } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface Alert {
  id: string;
  student: string;
  group: string;
  type: string;
  message: string;
  date: string;
}

const typeConfig: Record<string, { icon: typeof AlertTriangle; color: string; bg: string }> = {
  low_grade: { icon: TrendingDown, color: "text-destructive", bg: "bg-destructive/10" },
  attendance: { icon: Clock, color: "text-warning", bg: "bg-warning/10" },
  declining: { icon: AlertTriangle, color: "text-warning", bg: "bg-warning/10" },
  critical: { icon: AlertTriangle, color: "text-destructive", bg: "bg-destructive/10" },
};

const formatDate = (dateStr: string) => {
  const d = new Date(dateStr);
  const now = new Date();
  const diffDays = Math.floor((now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return "Hoy";
  if (diffDays === 1) return "Ayer";
  if (diffDays < 7) return `Hace ${diffDays} días`;
  return `Hace ${Math.floor(diffDays / 7)} semana(s)`;
};

const AlertsPanel = () => {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAlerts = async () => {
      const { data } = await supabase
        .from("alertas")
        .select("id, tipo, mensaje, created_at, estudiantes(nombre, apellido, grupos(nombre))")
        .eq("estado", "active")
        .order("created_at", { ascending: false })
        .limit(5);

      const mapped: Alert[] = (data || []).map((a: any) => ({
        id: a.id,
        student: `${a.estudiantes?.nombre || ""} ${a.estudiantes?.apellido || ""}`,
        group: a.estudiantes?.grupos?.nombre || "",
        type: a.tipo,
        message: a.mensaje,
        date: formatDate(a.created_at),
      }));
      setAlerts(mapped);
      setLoading(false);
    };
    fetchAlerts();
  }, []);

  return (
    <div className="bg-card rounded-xl border border-border p-5 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-card-foreground">Alertas Tempranas</h3>
        <span className="text-xs bg-destructive/10 text-destructive font-semibold px-2.5 py-1 rounded-full">
          {alerts.length} activas
        </span>
      </div>
      {loading ? (
        <p className="text-sm text-muted-foreground text-center py-8">Cargando...</p>
      ) : alerts.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-8">Sin alertas activas</p>
      ) : (
        <div className="space-y-3">
          {alerts.map((alert) => {
            const config = typeConfig[alert.type] || typeConfig.declining;
            const Icon = config.icon;
            return (
              <div key={alert.id} className="flex gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors cursor-pointer group">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${config.bg}`}>
                  <Icon className={`w-4 h-4 ${config.color}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-card-foreground">{alert.student}</p>
                    <span className="text-[11px] text-muted-foreground bg-secondary px-1.5 py-0.5 rounded">{alert.group}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5 truncate">{alert.message}</p>
                </div>
                <span className="text-[11px] text-muted-foreground flex-shrink-0">{alert.date}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AlertsPanel;
