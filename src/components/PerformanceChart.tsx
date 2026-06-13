import { useState, useEffect } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from "recharts";
import { supabase } from "@/integrations/supabase/client";

interface MateriaRendimiento {
  subject: string;
  promedio: number;
}

const PerformanceChart = () => {
  const [data, setData] = useState<MateriaRendimiento[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const [materiasRes, actividadesRes, calificacionesRes] = await Promise.all([
        supabase.from("materias").select("id, nombre"),
        supabase.from("actividades").select("id, materia_id"),
        supabase.from("calificaciones").select("actividad_id, calificacion"),
      ]);

      const materias = materiasRes.data || [];
      const actividades = actividadesRes.data || [];
      const calificaciones = calificacionesRes.data || [];

      const actMateriaMap = new Map(actividades.map(a => [a.id, a.materia_id]));

      const materiaCalMap = new Map<string, number[]>();
      calificaciones.forEach(c => {
        const materiaId = actMateriaMap.get(c.actividad_id);
        if (materiaId) {
          if (!materiaCalMap.has(materiaId)) materiaCalMap.set(materiaId, []);
          materiaCalMap.get(materiaId)!.push(Number(c.calificacion));
        }
      });

      const result: MateriaRendimiento[] = materias
        .map(m => {
          const cals = materiaCalMap.get(m.id) || [];
          const prom = cals.length > 0 ? Math.round(cals.reduce((s, v) => s + v, 0) / cals.length) : 0;
          return { subject: m.nombre, promedio: prom };
        })
        .filter(m => m.promedio > 0);

      setData(result);
      setLoading(false);
    };
    fetchData();
  }, []);

  const getBarColor = (value: number) => {
    if (value >= 90) return "hsl(152, 55%, 42%)";
    if (value >= 80) return "hsl(210, 70%, 55%)";
    if (value >= 70) return "hsl(36, 90%, 55%)";
    return "hsl(0, 72%, 55%)";
  };

  if (loading) {
    return (
      <div className="bg-card rounded-xl border border-border p-5 animate-fade-in">
        <h3 className="font-semibold text-card-foreground mb-4">Rendimiento por Materia</h3>
        <div className="h-[260px] flex items-center justify-center">
          <p className="text-sm text-muted-foreground">Cargando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-xl border border-border p-5 animate-fade-in">
      <h3 className="font-semibold text-card-foreground mb-4">Rendimiento por Materia</h3>
      <div className="h-[260px]">
        {data.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis
                dataKey="subject"
                tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
                axisLine={{ stroke: "hsl(var(--border))" }}
                tickLine={false}
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                  fontSize: "13px",
                }}
                formatter={(value: number) => [`${value}%`, "Promedio"]}
              />
              <Bar dataKey="promedio" radius={[6, 6, 0, 0]} maxBarSize={40}>
                {data.map((entry, index) => (
                  <Cell key={index} fill={getBarColor(entry.promedio)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex items-center justify-center h-full">
            <p className="text-sm text-muted-foreground">Sin datos de calificaciones por materia</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PerformanceChart;
