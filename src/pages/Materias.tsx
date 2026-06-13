import { useState, useEffect } from "react";
import { Plus, BookOpen, Trash2, Link2, Unlink } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

interface Materia {
  id: string;
  nombre: string;
}

interface Grupo {
  id: string;
  nombre: string;
}

interface Asignacion {
  id: string;
  materia_id: string;
  grupo_id: string;
  materia_nombre: string;
  grupo_nombre: string;
}

const Materias = () => {
  const { user } = useAuth();
  const [materias, setMaterias] = useState<Materia[]>([]);
  const [grupos, setGrupos] = useState<Grupo[]>([]);
  const [asignaciones, setAsignaciones] = useState<Asignacion[]>([]);
  const [loading, setLoading] = useState(true);

  // Materia form
  const [materiaDialog, setMateriaDialog] = useState(false);
  const [newMateria, setNewMateria] = useState("");

  // Asignacion form
  const [asignacionDialog, setAsignacionDialog] = useState(false);
  const [selMateriaId, setSelMateriaId] = useState("");
  const [selGrupoId, setSelGrupoId] = useState("");

  const fetchData = async () => {
    setLoading(true);
    const [matRes, grupoRes, asigRes] = await Promise.all([
      supabase.from("materias").select("id, nombre").order("nombre"),
      supabase.from("grupos").select("id, nombre").order("nombre"),
      supabase.from("asignaciones").select("id, materia_id, grupo_id, materias(nombre), grupos(nombre)"),
    ]);
    setMaterias(matRes.data || []);
    setGrupos(grupoRes.data || []);
    setAsignaciones(
      (asigRes.data || []).map((a: any) => ({
        id: a.id,
        materia_id: a.materia_id,
        grupo_id: a.grupo_id,
        materia_nombre: a.materias?.nombre || "",
        grupo_nombre: a.grupos?.nombre || "",
      }))
    );
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const handleCreateMateria = async () => {
    if (!newMateria.trim()) { toast.error("Ingresa el nombre de la materia"); return; }
    const { error } = await supabase.from("materias").insert({ nombre: newMateria.trim(), user_id: user?.id });
    if (error) { toast.error("Error al crear materia"); return; }
    toast.success("Materia creada");
    setMateriaDialog(false);
    setNewMateria("");
    fetchData();
  };

  const handleDeleteMateria = async (id: string) => {
    const { error } = await supabase.from("materias").delete().eq("id", id);
    if (error) { toast.error("Error al eliminar"); return; }
    toast.success("Materia eliminada");
    fetchData();
  };

  const handleCreateAsignacion = async () => {
    if (!selMateriaId || !selGrupoId) { toast.error("Selecciona materia y grupo"); return; }
    const exists = asignaciones.find(a => a.materia_id === selMateriaId && a.grupo_id === selGrupoId);
    if (exists) { toast.error("Esta asignación ya existe"); return; }
    const { error } = await supabase.from("asignaciones").insert({
      user_id: user?.id,
      materia_id: selMateriaId,
      grupo_id: selGrupoId,
    });
    if (error) { toast.error("Error al crear asignación"); return; }
    toast.success("Asignación creada");
    setAsignacionDialog(false);
    setSelMateriaId("");
    setSelGrupoId("");
    fetchData();
  };

  const handleDeleteAsignacion = async (id: string) => {
    const { error } = await supabase.from("asignaciones").delete().eq("id", id);
    if (error) { toast.error("Error al eliminar"); return; }
    toast.success("Asignación eliminada");
    fetchData();
  };

  // Group asignaciones by grupo
  const asignacionesByGrupo = grupos.map(g => ({
    ...g,
    materias: asignaciones.filter(a => a.grupo_id === g.id),
  })).filter(g => g.materias.length > 0);

  if (loading) {
    return <div className="flex items-center justify-center h-64"><p className="text-muted-foreground">Cargando...</p></div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Materias y Asignaciones</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Gestiona las materias y vincúlalas a tus grupos</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card><CardContent className="flex items-center gap-4 p-5">
          <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center"><BookOpen className="w-5 h-5 text-primary" /></div>
          <div><p className="text-2xl font-bold text-foreground">{materias.length}</p><p className="text-xs text-muted-foreground">Materias</p></div>
        </CardContent></Card>
        <Card><CardContent className="flex items-center gap-4 p-5">
          <div className="w-11 h-11 rounded-xl bg-chart-2/10 flex items-center justify-center"><Link2 className="w-5 h-5 text-chart-2" /></div>
          <div><p className="text-2xl font-bold text-foreground">{asignaciones.length}</p><p className="text-xs text-muted-foreground">Asignaciones</p></div>
        </CardContent></Card>
        <Card><CardContent className="flex items-center gap-4 p-5">
          <div className="w-11 h-11 rounded-xl bg-chart-4/10 flex items-center justify-center"><Unlink className="w-5 h-5 text-chart-4" /></div>
          <div><p className="text-2xl font-bold text-foreground">{grupos.filter(g => !asignaciones.some(a => a.grupo_id === g.id)).length}</p><p className="text-xs text-muted-foreground">Grupos sin asignar</p></div>
        </CardContent></Card>
      </div>

      <Tabs defaultValue="materias">
        <TabsList>
          <TabsTrigger value="materias">Materias</TabsTrigger>
          <TabsTrigger value="asignaciones">Asignaciones por grupo</TabsTrigger>
        </TabsList>

        <TabsContent value="materias" className="space-y-4 mt-4">
          <div className="flex justify-end">
            <Button onClick={() => setMateriaDialog(true)} className="gap-2" size="sm">
              <Plus className="w-4 h-4" /> Nueva Materia
            </Button>
          </div>
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Materia</TableHead>
                    <TableHead className="text-center">Grupos asignados</TableHead>
                    <TableHead className="w-[60px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {materias.map((m) => {
                    const gruposCount = asignaciones.filter(a => a.materia_id === m.id).length;
                    return (
                      <TableRow key={m.id}>
                        <TableCell className="font-medium text-sm">{m.nombre}</TableCell>
                        <TableCell className="text-center">
                          <Badge variant="secondary" className="text-[10px]">{gruposCount}</Badge>
                        </TableCell>
                        <TableCell>
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleDeleteMateria(m.id)}>
                            <Trash2 className="w-3.5 h-3.5 text-destructive" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
              {materias.length === 0 && (
                <div className="text-center py-12">
                  <BookOpen className="w-10 h-10 text-muted-foreground/40 mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">No hay materias registradas</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="asignaciones" className="space-y-4 mt-4">
          <div className="flex justify-end">
            <Button onClick={() => setAsignacionDialog(true)} className="gap-2" size="sm" disabled={materias.length === 0 || grupos.length === 0}>
              <Plus className="w-4 h-4" /> Nueva Asignación
            </Button>
          </div>

          {asignacionesByGrupo.length === 0 ? (
            <div className="text-center py-12">
              <Link2 className="w-10 h-10 text-muted-foreground/40 mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">No hay asignaciones. Crea materias y vincúlalas a tus grupos.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {asignacionesByGrupo.map((g) => (
                <Card key={g.id}>
                  <CardContent className="p-5 space-y-3">
                    <h3 className="font-semibold text-foreground">{g.nombre}</h3>
                    <div className="space-y-2">
                      {g.materias.map((a) => (
                        <div key={a.id} className="flex items-center justify-between p-2 rounded-lg bg-muted/50 group">
                          <div className="flex items-center gap-2">
                            <BookOpen className="w-4 h-4 text-primary" />
                            <span className="text-sm">{a.materia_nombre}</span>
                          </div>
                          <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => handleDeleteAsignacion(a.id)}>
                            <Trash2 className="w-3 h-3 text-destructive" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Dialog nueva materia */}
      <Dialog open={materiaDialog} onOpenChange={setMateriaDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nueva materia</DialogTitle>
            <DialogDescription>Ingresa el nombre de la asignatura</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Nombre</Label>
              <Input placeholder="Ej: Matemáticas" value={newMateria} onChange={(e) => setNewMateria(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setMateriaDialog(false)}>Cancelar</Button>
            <Button onClick={handleCreateMateria}>Crear</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog nueva asignación */}
      <Dialog open={asignacionDialog} onOpenChange={setAsignacionDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nueva asignación</DialogTitle>
            <DialogDescription>Vincula una materia a un grupo</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Materia</Label>
              <Select value={selMateriaId} onValueChange={setSelMateriaId}>
                <SelectTrigger><SelectValue placeholder="Seleccionar materia" /></SelectTrigger>
                <SelectContent>{materias.map(m => <SelectItem key={m.id} value={m.id}>{m.nombre}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Grupo</Label>
              <Select value={selGrupoId} onValueChange={setSelGrupoId}>
                <SelectTrigger><SelectValue placeholder="Seleccionar grupo" /></SelectTrigger>
                <SelectContent>{grupos.map(g => <SelectItem key={g.id} value={g.id}>{g.nombre}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAsignacionDialog(false)}>Cancelar</Button>
            <Button onClick={handleCreateAsignacion}>Asignar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Materias;
