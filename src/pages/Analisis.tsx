import { useState, useEffect } from "react";
import { BarChart3, TrendingUp, TrendingDown, Users, AlertTriangle, Target } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, Legend
} from "recharts";
import { supabase } from "@/integrations/supabase/client";

interface GrupoRendimiento { grupo: string; promedio: number; estudiantes: number; }
interface TendenciaItem { mes: string; promedio: number; }
interface DistribucionItem { name: string; value: number; color: string; }
interface EstudianteRiesgo {
  nombre: string; apellido: string; grupo: string; promedio: number;
  tendencia: string; asistencia: number;
}
interface TipoRendimiento { tipo: string; promedio: number; }

const Analisis = () => {
  const [loading, setLoading] = useState(true);
  const [rendimientoPorGrupo, setRendimientoPorGrupo] = useState<GrupoRendimiento[]>([]);
  const [tendenciaMensual, setTendenciaMensual] = useState<TendenciaItem[]>([]);
  const [distribucionRiesgo, setDistribucionRiesgo] = useState<DistribucionItem[]>([]);
  const [estudiantesEnRiesgo, setEstudiantesEnRiesgo] = useState<EstudianteRiesgo[]>([]);
  const [rendimientoPorTipo, setRendimientoPorTipo] = useState<TipoRendimiento[]>([]);
  const [promedioGeneral, setPromedioGeneral] = useState(0);
  const [totalEstudiantes, setTotalEstudiantes] = useState(0);
  const [totalEnRiesgo, setTotalEnRiesgo] = useState(0);
  const [mejoraMensual, setMejoraMensual] = useState(0);

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    setLoading(true);
    const [gruposRes, estudiantesRes, calificacionesRes, actividadesRes] = await Promise.all([
      supabase.from("grupos").select("id, nombre"),
      supabase.from("estudiantes").select("id, nombre, apellido, grupo_id, tendencia, asistencia"),
      supabase.from("calificaciones").select("estudiante_id, actividad_id, calificacion, created_at"),
      supabase.from("actividades").select("id, tipo, grupo_id"),
    ]);

    const grupos = gruposRes.data || [];
    const estudiantes = estudiantesRes.data || [];
    const calificaciones = calificacionesRes.data || [];
    const actividades = actividadesRes.data || [];

    setTotalEstudiantes(estudiantes.length);

    // Map estudiante -> grupo
    const estGrupoMap = new Map(estudiantes.map(e => [e.id, e.grupo_id]));
    const grupoNameMap = new Map(grupos.map(g => [g.id, g.nombre]));
    const actTipoMap = new Map(actividades.map(a => [a.id, a.tipo]));

    // --- Rendimiento por Grupo ---
    const grupoCalMap = new Map<string, number[]>();
    const grupoEstCount = new Map<string, number>();
    estudiantes.forEach(e => {
      grupoEstCount.set(e.grupo_id, (grupoEstCount.get(e.grupo_id) || 0) + 1);
    });
    calificaciones.forEach(c => {
      const gId = estGrupoMap.get(c.estudiante_id);
      if (gId) {
        if (!grupoCalMap.has(gId)) grupoCalMap.set(gId, []);
        grupoCalMap.get(gId)!.push(Number(c.calificacion));
      }
    });
    const rpg: GrupoRendimiento[] = grupos.map(g => {
      const cals = grupoCalMap.get(g.id) || [];
      const prom = cals.length > 0 ? Math.round(cals.reduce((s, v) => s + v, 0) / cals.length) : 0;
      return { grupo: g.nombre, promedio: prom, estudiantes: grupoEstCount.get(g.id) || 0 };
    }).sort((a, b) => a.grupo.localeCompare(b.grupo));
    setRendimientoPorGrupo(rpg);

    // --- Promedio general ---
    const allCals = calificaciones.map(c => Number(c.calificacion));
    const promGen = allCals.length > 0 ? Math.round((allCals.reduce((s, v) => s + v, 0) / allCals.length) * 10) / 10 : 0;
    setPromedioGeneral(promGen);

    // --- Distribución de rendimiento por estudiante ---
    const estCalMap = new Map<string, number[]>();
    calificaciones.forEach(c => {
      if (!estCalMap.has(c.estudiante_id)) estCalMap.set(c.estudiante_id, []);
      estCalMap.get(c.estudiante_id)!.push(Number(c.calificacion));
    });
    let excelente = 0, bueno = 0, regular = 0, enRiesgo = 0;
    estudiantes.forEach(e => {
      const cals = estCalMap.get(e.id) || [];
      const prom = cals.length > 0 ? cals.reduce((s, v) => s + v, 0) / cals.length : -1;
      if (prom < 0) return;
      if (prom >= 90) excelente++;
      else if (prom >= 80) bueno++;
      else if (prom >= 70) regular++;
      else enRiesgo++;
    });
    setDistribucionRiesgo([
      { name: "Excelente (≥90%)", value: excelente, color: "hsl(152, 55%, 42%)" },
      { name: "Bueno (≥80%)", value: bueno, color: "hsl(210, 70%, 55%)" },
      { name: "Regular (≥70%)", value: regular, color: "hsl(36, 90%, 55%)" },
      { name: "En riesgo (<70%)", value: enRiesgo, color: "hsl(0, 72%, 55%)" },
    ]);
    setTotalEnRiesgo(enRiesgo);

    // --- Estudiantes en riesgo ---
    const riesgoList: EstudianteRiesgo[] = [];
    estudiantes.forEach(e => {
      const cals = estCalMap.get(e.id) || [];
      const prom = cals.length > 0 ? Math.round(cals.reduce((s, v) => s + v, 0) / cals.length) : -1;
      if (prom >= 0 && prom < 70) {
        riesgoList.push({
          nombre: e.nombre,
          apellido: e.apellido,
          grupo: grupoNameMap.get(e.grupo_id) || "",
          promedio: prom,
          tendencia: e.tendencia,
          asistencia: Number(e.asistencia),
        });
      }
    });
    riesgoList.sort((a, b) => a.promedio - b.promedio);
    setEstudiantesEnRiesgo(riesgoList);

    // --- Tendencia mensual (basada en created_at de calificaciones) ---
    const mesesMap = new Map<string, number[]>();
    const monthNames = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
    calificaciones.forEach(c => {
      const d = new Date(c.created_at);
      const key = `${d.getFullYear()}-${String(d.getMonth()).padStart(2, "0")}`;
      if (!mesesMap.has(key)) mesesMap.set(key, []);
      mesesMap.get(key)!.push(Number(c.calificacion));
    });
    const sortedMonths = Array.from(mesesMap.entries()).sort((a, b) => a[0].localeCompare(b[0]));
    const tend: TendenciaItem[] = sortedMonths.map(([key, vals]) => {
      const d = new Date(key + "-01");
      return {
        mes: monthNames[d.getMonth()] + " " + d.getFullYear().toString().slice(2),
        promedio: Math.round(vals.reduce((s, v) => s + v, 0) / vals.length),
      };
    });
    setTendenciaMensual(tend);

    // Mejora vs mes anterior
    if (tend.length >= 2) {
      const last = tend[tend.length - 1].promedio;
      const prev = tend[tend.length - 2].promedio;
      setMejoraMensual(Math.round((last - prev) * 10) / 10);
    }

    // --- Rendimiento por tipo de actividad ---
    const tipoCalMap = new Map<string, number[]>();
    calificaciones.forEach(c => {
      const tipo = actTipoMap.get(c.actividad_id);
      if (tipo) {
        if (!tipoCalMap.has(tipo)) tipoCalMap.set(tipo, []);
        tipoCalMap.get(tipo)!.push(Number(c.calificacion));
      }
    });
    const rpt: TipoRendimiento[] = Array.from(tipoCalMap.entries()).map(([tipo, vals]) => ({
      tipo: tipo.charAt(0).toUpperCase() + tipo.slice(1),
      promedio: Math.round(vals.reduce((s, v) => s + v, 0) / vals.length),
    })).sort((a, b) => b.promedio - a.promedio);
    setRendimientoPorTipo(rpt);

    setLoading(false);
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64"><p className="text-muted-foreground">Cargando análisis...</p></div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Análisis de Rendimiento</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Datos en tiempo real de tu base de datos</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card><CardContent className="p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center"><Target className="w-5 h-5 text-primary" /></div>
            <div><p className="text-2xl font-bold text-card-foreground">{promedioGeneral}%</p><p className="text-xs text-muted-foreground">Promedio General</p></div>
          </div>
        </CardContent></Card>
        <Card><CardContent className="p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-chart-2/10 flex items-center justify-center"><Users className="w-5 h-5 text-chart-2" /></div>
            <div><p className="text-2xl font-bold text-card-foreground">{totalEstudiantes}</p><p className="text-xs text-muted-foreground">Estudiantes Activos</p></div>
          </div>
        </CardContent></Card>
        <Card><CardContent className="p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-destructive/10 flex items-center justify-center"><AlertTriangle className="w-5 h-5 text-destructive" /></div>
            <div><p className="text-2xl font-bold text-card-foreground">{totalEnRiesgo}</p><p className="text-xs text-muted-foreground">En Riesgo Académico</p></div>
          </div>
        </CardContent></Card>
        <Card><CardContent className="p-5">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${mejoraMensual >= 0 ? "bg-chart-3/10" : "bg-destructive/10"}`}>
              {mejoraMensual >= 0 ? <TrendingUp className="w-5 h-5 text-chart-3" /> : <TrendingDown className="w-5 h-5 text-destructive" />}
            </div>
            <div>
              <p className={`text-2xl font-bold ${mejoraMensual >= 0 ? "text-chart-3" : "text-destructive"}`}>{mejoraMensual >= 0 ? "+" : ""}{mejoraMensual}%</p>
              <p className="text-xs text-muted-foreground">vs Mes Anterior</p>
            </div>
          </div>
        </CardContent></Card>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-primary" /> Rendimiento por Grupo
            </CardTitle>
          </CardHeader>
          <CardContent>
            {rendimientoPorGrupo.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={rendimientoPorGrupo} barSize={32}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(214, 20%, 90%)" />
                  <XAxis dataKey="grupo" fontSize={12} tick={{ fill: "hsl(215, 12%, 50%)" }} />
                  <YAxis domain={[0, 100]} fontSize={12} tick={{ fill: "hsl(215, 12%, 50%)" }} />
                  <Tooltip contentStyle={{ borderRadius: "8px", border: "1px solid hsl(214, 20%, 90%)", fontSize: "13px" }}
                    formatter={(value: number, _: any, props: any) => [`${value}% (${props.payload.estudiantes} est.)`, "Promedio"]} />
                  <Bar dataKey="promedio" radius={[6, 6, 0, 0]}>
                    {rendimientoPorGrupo.map((entry, index) => (
                      <Cell key={index} fill={
                        entry.promedio >= 90 ? "hsl(152, 55%, 42%)" :
                        entry.promedio >= 80 ? "hsl(210, 70%, 55%)" :
                        entry.promedio >= 70 ? "hsl(36, 90%, 55%)" :
                        "hsl(0, 72%, 55%)"
                      } />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-muted-foreground text-sm text-center py-10">Sin datos de calificaciones</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">Distribución de Rendimiento</CardTitle>
          </CardHeader>
          <CardContent>
            {distribucionRiesgo.some(d => d.value > 0) ? (
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie data={distribucionRiesgo} cx="50%" cy="45%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value">
                    {distribucionRiesgo.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Pie>
                  <Legend verticalAlign="bottom" iconType="circle" iconSize={8} wrapperStyle={{ fontSize: "11px" }} />
                  <Tooltip formatter={(value: number) => [`${value} estudiantes`]} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-muted-foreground text-sm text-center py-10">Sin datos</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-primary" /> Tendencia Mensual
            </CardTitle>
          </CardHeader>
          <CardContent>
            {tendenciaMensual.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={tendenciaMensual}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(214, 20%, 90%)" />
                  <XAxis dataKey="mes" fontSize={12} tick={{ fill: "hsl(215, 12%, 50%)" }} />
                  <YAxis domain={[0, 100]} fontSize={12} tick={{ fill: "hsl(215, 12%, 50%)" }} />
                  <Tooltip contentStyle={{ borderRadius: "8px", border: "1px solid hsl(214, 20%, 90%)", fontSize: "13px" }}
                    formatter={(value: number) => [`${value}%`, "Promedio"]} />
                  <Line type="monotone" dataKey="promedio" stroke="hsl(142, 60%, 40%)" strokeWidth={2.5} dot={{ r: 4, fill: "hsl(142, 60%, 40%)" }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-muted-foreground text-sm text-center py-10">Sin datos históricos</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">Rendimiento por Tipo de Actividad</CardTitle>
          </CardHeader>
          <CardContent>
            {rendimientoPorTipo.length > 0 ? (
              <div className="space-y-4 mt-2">
                {rendimientoPorTipo.map((item) => (
                  <div key={item.tipo}>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-sm font-medium text-card-foreground">{item.tipo}</span>
                      <span className={`text-sm font-bold ${
                        item.promedio >= 90 ? "text-chart-3" :
                        item.promedio >= 80 ? "text-chart-2" :
                        item.promedio >= 70 ? "text-chart-4" :
                        "text-destructive"
                      }`}>{item.promedio}%</span>
                    </div>
                    <Progress value={item.promedio} className={`h-2 ${
                      item.promedio >= 90 ? "[&>div]:bg-chart-3" :
                      item.promedio >= 80 ? "[&>div]:bg-chart-2" :
                      item.promedio >= 70 ? "[&>div]:bg-chart-4" :
                      "[&>div]:bg-destructive"
                    }`} />
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-sm text-center py-10">Sin datos</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Estudiantes en Riesgo */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-destructive" /> Estudiantes en Riesgo Académico
          </CardTitle>
        </CardHeader>
        <CardContent>
          {estudiantesEnRiesgo.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-3 font-semibold text-muted-foreground">Estudiante</th>
                    <th className="text-left py-3 px-3 font-semibold text-muted-foreground">Grupo</th>
                    <th className="text-left py-3 px-3 font-semibold text-muted-foreground">Promedio</th>
                    <th className="text-left py-3 px-3 font-semibold text-muted-foreground">Asistencia</th>
                    <th className="text-left py-3 px-3 font-semibold text-muted-foreground">Tendencia</th>
                    <th className="text-left py-3 px-3 font-semibold text-muted-foreground">Nivel</th>
                  </tr>
                </thead>
                <tbody>
                  {estudiantesEnRiesgo.map((est, i) => (
                    <tr key={i} className="border-b border-border/50 hover:bg-muted/50 transition-colors">
                      <td className="py-3 px-3 font-medium text-card-foreground">{est.nombre} {est.apellido}</td>
                      <td className="py-3 px-3">
                        <span className="text-xs bg-secondary px-2 py-0.5 rounded text-secondary-foreground">{est.grupo}</span>
                      </td>
                      <td className="py-3 px-3">
                        <span className={`font-bold ${est.promedio < 60 ? "text-destructive" : "text-chart-4"}`}>{est.promedio}%</span>
                      </td>
                      <td className="py-3 px-3">
                        <span className={est.asistencia < 75 ? "text-destructive" : "text-muted-foreground"}>{est.asistencia}%</span>
                      </td>
                      <td className="py-3 px-3">
                        {est.tendencia === "down" ? (
                          <span className="flex items-center gap-1 text-destructive text-xs font-medium"><TrendingDown className="w-3.5 h-3.5" /> Bajando</span>
                        ) : est.tendencia === "up" ? (
                          <span className="flex items-center gap-1 text-chart-3 text-xs font-medium"><TrendingUp className="w-3.5 h-3.5" /> Subiendo</span>
                        ) : (
                          <span className="text-xs text-muted-foreground">Estable</span>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        <span className={`text-xs font-semibold px-2 py-1 rounded-full ${
                          est.promedio < 60 ? "bg-destructive/10 text-destructive" : "bg-chart-4/10 text-chart-4"
                        }`}>
                          {est.promedio < 60 ? "Crítico" : "En riesgo"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-muted-foreground text-sm text-center py-6">No hay estudiantes en riesgo 🎉</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Analisis;
