import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";

interface StudentView {
  id: string;
  name: string;
  group: string;
  average: number;
  status: "risk" | "watch" | "good";
  trend: string;
}

const statusConfig = {
  risk: { label: "En riesgo", className: "bg-destructive/10 text-destructive" },
  watch: { label: "Observar", className: "bg-warning/10 text-warning" },
  good: { label: "Buen nivel", className: "bg-success/10 text-success" },
};

const trendConfig: Record<string, string> = {
  up: "↑",
  down: "↓",
  stable: "→",
};

const RecentStudents = () => {
  const [students, setStudents] = useState<StudentView[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchStudents = async () => {
      const { data: estudiantes } = await supabase
        .from("estudiantes")
        .select("id, nombre, apellido, grupo_id, tendencia, grupos(nombre)")
        .order("updated_at", { ascending: false })
        .limit(6);

      if (!estudiantes || estudiantes.length === 0) { setLoading(false); return; }

      const enriched = await Promise.all(
        estudiantes.map(async (e: any) => {
          const { data: cals } = await supabase
            .from("calificaciones")
            .select("calificacion")
            .eq("estudiante_id", e.id);
          const calsList = cals || [];
          const avg = calsList.length > 0
            ? Math.round(calsList.reduce((s: number, c: any) => s + Number(c.calificacion), 0) / calsList.length)
            : 0;
          const status: "risk" | "watch" | "good" = avg > 0 && avg < 70 ? "risk" : avg >= 70 && avg < 80 ? "watch" : "good";
          return {
            id: e.id,
            name: `${e.nombre} ${e.apellido}`,
            group: e.grupos?.nombre || "",
            average: avg,
            status,
            trend: e.tendencia,
          };
        })
      );
      setStudents(enriched);
      setLoading(false);
    };
    fetchStudents();
  }, []);

  if (loading) {
    return (
      <div className="bg-card rounded-xl border border-border p-5 animate-fade-in">
        <h3 className="font-semibold text-card-foreground mb-4">Estudiantes Destacados</h3>
        <p className="text-sm text-muted-foreground text-center py-8">Cargando...</p>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-xl border border-border p-5 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-card-foreground">Estudiantes Destacados</h3>
        <button onClick={() => navigate("/estudiantes")} className="text-xs text-primary font-medium hover:underline">Ver todos</button>
      </div>
      {students.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-8">Sin estudiantes registrados</p>
      ) : (
        <div className="space-y-2">
          {students.map((s) => {
            const config = statusConfig[s.status];
            return (
              <div key={s.id} className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer">
                <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <span className="text-sm font-bold text-primary">{s.name.charAt(0)}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-card-foreground">{s.name}</p>
                  <p className="text-xs text-muted-foreground">{s.group}</p>
                </div>
                <div className="text-right flex items-center gap-2">
                  <span className="text-sm font-bold text-card-foreground">
                    {s.average}% {trendConfig[s.trend] || "→"}
                  </span>
                  <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${config.className}`}>
                    {config.label}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default RecentStudents;
