import { useState, useEffect } from "react";
import { Search, Plus, GraduationCap, TrendingUp, TrendingDown, AlertTriangle, ChevronRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import ObservacionesEstudiante from "@/components/ObservacionesEstudiante";

interface EstudianteView {
  id: string;
  nombre: string;
  apellido: string;
  grupo_id: string;
  grupo_nombre: string;
  asistencia: number;
  tendencia: string;
  estado: string;
  promedio: number;
  alertas: number;
}

const getEstadoBadge = (estado: string) => {
  switch (estado) {
    case "activo": return <Badge variant="default" className="text-[10px]">Activo</Badge>;
    case "en riesgo": return <Badge variant="secondary" className="text-[10px] bg-warning/15 text-warning-foreground border-warning/30">En riesgo</Badge>;
    case "crítico": return <Badge variant="destructive" className="text-[10px]">Crítico</Badge>;
    default: return null;
  }
};

const getTendenciaIcon = (tendencia: string) => {
  switch (tendencia) {
    case "up": return <TrendingUp className="w-4 h-4 text-primary" />;
    case "down": return <TrendingDown className="w-4 h-4 text-destructive" />;
    default: return <div className="w-4 h-4 rounded-full bg-muted" />;
  }
};

const getInitials = (nombre: string, apellido: string) => `${nombre[0]}${apellido[0]}`.toUpperCase();

const avatarColors = [
  "bg-primary/15 text-primary",
  "bg-chart-2/15 text-chart-2",
  "bg-chart-3/15 text-chart-3",
  "bg-chart-4/15 text-chart-4",
  "bg-chart-5/15 text-chart-5",
];

const Estudiantes = () => {
  const [estudiantes, setEstudiantes] = useState<EstudianteView[]>([]);
  const [grupos, setGrupos] = useState<{ id: string; nombre: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterGrupo, setFilterGrupo] = useState("todos");
  const [filterEstado, setFilterEstado] = useState("todos");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedEstudiante, setSelectedEstudiante] = useState<EstudianteView | null>(null);
  const [newNombre, setNewNombre] = useState("");
  const [newApellido, setNewApellido] = useState("");
  const [newGrupoId, setNewGrupoId] = useState("");

  const fetchData = async () => {
    setLoading(true);
    const [gruposRes, estRes] = await Promise.all([
      supabase.from("grupos").select("id, nombre"),
      supabase.from("estudiantes").select("*, grupos(nombre)"),
    ]);
    const gruposList = gruposRes.data || [];
    setGrupos(gruposList);

    const ests = estRes.data || [];
    const enriched = await Promise.all(
      ests.map(async (e: any) => {
        const [calRes, alertRes] = await Promise.all([
          supabase.from("calificaciones").select("calificacion").eq("estudiante_id", e.id),
          supabase.from("alertas").select("id", { count: "exact", head: true }).eq("estudiante_id", e.id).eq("estado", "active"),
        ]);
        const cals = calRes.data || [];
        const promedio = cals.length > 0 ? Math.round(cals.reduce((s: number, c: any) => s + Number(c.calificacion), 0) / cals.length) : 0;
        return {
          id: e.id,
          nombre: e.nombre,
          apellido: e.apellido,
          grupo_id: e.grupo_id,
          grupo_nombre: e.grupos?.nombre || "",
          asistencia: Number(e.asistencia),
          tendencia: e.tendencia,
          estado: e.estado,
          promedio,
          alertas: alertRes.count || 0,
        };
      })
    );
    setEstudiantes(enriched);
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const handleCreate = async () => {
    if (!newNombre || !newApellido || !newGrupoId) { toast.error("Completa todos los campos"); return; }
    const { error } = await supabase.from("estudiantes").insert({ nombre: newNombre, apellido: newApellido, grupo_id: newGrupoId });
    if (error) { toast.error("Error al registrar estudiante"); return; }
    toast.success("Estudiante registrado");
    setDialogOpen(false);
    setNewNombre(""); setNewApellido(""); setNewGrupoId("");
    fetchData();
  };

  const filtered = estudiantes.filter((e) => {
    const matchSearch = `${e.nombre} ${e.apellido}`.toLowerCase().includes(search.toLowerCase());
    const matchGrupo = filterGrupo === "todos" || e.grupo_id === filterGrupo;
    const matchEstado = filterEstado === "todos" || e.estado === filterEstado;
    return matchSearch && matchGrupo && matchEstado;
  });

  const enRiesgo = estudiantes.filter(e => e.estado === "en riesgo" || e.estado === "crítico").length;
  const promedioGeneral = estudiantes.length > 0 ? Math.round(estudiantes.reduce((s, e) => s + e.promedio, 0) / estudiantes.length) : 0;

  if (loading) {
    return <div className="flex items-center justify-center h-64"><p className="text-muted-foreground">Cargando estudiantes...</p></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Estudiantes</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Seguimiento individual de cada estudiante</p>
        </div>
        <Button onClick={() => setDialogOpen(true)} className="gap-2">
          <Plus className="w-4 h-4" /> Nuevo Estudiante
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card><CardContent className="flex items-center gap-4 p-5">
          <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center"><GraduationCap className="w-5 h-5 text-primary" /></div>
          <div><p className="text-2xl font-bold text-foreground">{estudiantes.length}</p><p className="text-xs text-muted-foreground">Total estudiantes</p></div>
        </CardContent></Card>
        <Card><CardContent className="flex items-center gap-4 p-5">
          <div className="w-11 h-11 rounded-xl bg-destructive/10 flex items-center justify-center"><AlertTriangle className="w-5 h-5 text-destructive" /></div>
          <div><p className="text-2xl font-bold text-destructive">{enRiesgo}</p><p className="text-xs text-muted-foreground">En riesgo o crítico</p></div>
        </CardContent></Card>
        <Card><CardContent className="flex items-center gap-4 p-5">
          <div className="w-11 h-11 rounded-xl bg-chart-3/10 flex items-center justify-center"><TrendingUp className="w-5 h-5 text-chart-3" /></div>
          <div><p className="text-2xl font-bold text-foreground">{promedioGeneral}%</p><p className="text-xs text-muted-foreground">Promedio general</p></div>
        </CardContent></Card>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Buscar estudiante..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={filterGrupo} onValueChange={setFilterGrupo}>
          <SelectTrigger className="w-[160px]"><SelectValue placeholder="Grupo" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos los grupos</SelectItem>
            {grupos.map(g => <SelectItem key={g.id} value={g.id}>{g.nombre}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={filterEstado} onValueChange={setFilterEstado}>
          <SelectTrigger className="w-[140px]"><SelectValue placeholder="Estado" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos</SelectItem>
            <SelectItem value="activo">Activo</SelectItem>
            <SelectItem value="en riesgo">En riesgo</SelectItem>
            <SelectItem value="crítico">Crítico</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Estudiante</TableHead>
                <TableHead>Grupo</TableHead>
                <TableHead className="text-center">Promedio</TableHead>
                <TableHead className="text-center">Asistencia</TableHead>
                <TableHead className="text-center">Tendencia</TableHead>
                <TableHead className="text-center">Estado</TableHead>
                <TableHead className="text-center">Alertas</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((est, idx) => (
                <TableRow key={est.id} className="cursor-pointer hover:bg-muted/50" onClick={() => setSelectedEstudiante(est)}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="w-8 h-8">
                        <AvatarFallback className={`text-xs font-semibold ${avatarColors[idx % avatarColors.length]}`}>
                          {getInitials(est.nombre, est.apellido)}
                        </AvatarFallback>
                      </Avatar>
                      <p className="font-medium text-sm text-foreground">{est.nombre} {est.apellido}</p>
                    </div>
                  </TableCell>
                  <TableCell><Badge variant="outline" className="text-[10px]">{est.grupo_nombre}</Badge></TableCell>
                  <TableCell className="text-center">
                    <span className={`font-bold text-sm ${est.promedio >= 80 ? "text-primary" : est.promedio >= 70 ? "text-warning" : "text-destructive"}`}>{est.promedio}%</span>
                  </TableCell>
                  <TableCell className="text-center text-sm text-muted-foreground">{est.asistencia}%</TableCell>
                  <TableCell className="text-center">{getTendenciaIcon(est.tendencia)}</TableCell>
                  <TableCell className="text-center">{getEstadoBadge(est.estado)}</TableCell>
                  <TableCell className="text-center">
                    {est.alertas > 0 ? <Badge variant="destructive" className="text-[10px] px-1.5">{est.alertas}</Badge> : <span className="text-xs text-muted-foreground">—</span>}
                  </TableCell>
                  <TableCell><Button variant="ghost" size="icon" className="h-7 w-7"><ChevronRight className="w-4 h-4" /></Button></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {filtered.length === 0 && (
        <div className="text-center py-16">
          <GraduationCap className="w-12 h-12 text-muted-foreground/40 mx-auto mb-3" />
          <p className="text-muted-foreground font-medium">No se encontraron estudiantes</p>
        </div>
      )}

      <Dialog open={!!selectedEstudiante} onOpenChange={() => setSelectedEstudiante(null)}>
        <DialogContent className="max-w-xl max-h-[85vh] overflow-y-auto">
          {selectedEstudiante && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-3">
                  <Avatar className="w-12 h-12">
                    <AvatarFallback className="text-base font-bold bg-primary/15 text-primary">
                      {getInitials(selectedEstudiante.nombre, selectedEstudiante.apellido)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <DialogTitle>{selectedEstudiante.nombre} {selectedEstudiante.apellido}</DialogTitle>
                    <DialogDescription>Grupo {selectedEstudiante.grupo_nombre}</DialogDescription>
                  </div>
                </div>
              </DialogHeader>
              <div className="space-y-4 py-2">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Promedio</p>
                    <p className={`text-xl font-bold ${selectedEstudiante.promedio >= 80 ? "text-primary" : selectedEstudiante.promedio >= 70 ? "text-warning" : "text-destructive"}`}>{selectedEstudiante.promedio}%</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Asistencia</p>
                    <p className="text-xl font-bold text-foreground">{selectedEstudiante.asistencia}%</p>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2"><span className="text-xs text-muted-foreground">Estado:</span>{getEstadoBadge(selectedEstudiante.estado)}</div>
                  <div className="flex items-center gap-2"><span className="text-xs text-muted-foreground">Tendencia:</span>{getTendenciaIcon(selectedEstudiante.tendencia)}</div>
                </div>
                {selectedEstudiante.alertas > 0 && (
                  <div className="p-3 rounded-lg bg-destructive/5 border border-destructive/15 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-destructive" />
                    <p className="text-xs text-destructive">{selectedEstudiante.alertas} alerta(s) activa(s)</p>
                  </div>
                )}
                <div className="border-t border-border pt-3">
                  <ObservacionesEstudiante estudianteId={selectedEstudiante.id} />
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Registrar nuevo estudiante</DialogTitle>
            <DialogDescription>Ingresa los datos del estudiante</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Nombre</Label><Input placeholder="Nombre" value={newNombre} onChange={(e) => setNewNombre(e.target.value)} /></div>
              <div className="space-y-2"><Label>Apellido</Label><Input placeholder="Apellido" value={newApellido} onChange={(e) => setNewApellido(e.target.value)} /></div>
            </div>
            <div className="space-y-2">
              <Label>Grupo</Label>
              <Select value={newGrupoId} onValueChange={setNewGrupoId}>
                <SelectTrigger><SelectValue placeholder="Seleccionar grupo" /></SelectTrigger>
                <SelectContent>{grupos.map(g => <SelectItem key={g.id} value={g.id}>{g.nombre}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancelar</Button>
            <Button onClick={handleCreate}>Registrar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Estudiantes;
