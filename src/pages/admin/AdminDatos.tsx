import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table";

const useAll = (table: string) => {
  const [rows, setRows] = useState<any[]>([]);
  useEffect(() => {
    (supabase as any).from(table).select("*").limit(200).then(({ data }: any) => setRows(data || []));
  }, [table]);
  return rows;
};

const AdminDatos = () => {
  const grupos = useAll("grupos");
  const estudiantes = useAll("estudiantes");
  const alertas = useAll("alertas");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Datos globales</h1>
        <p className="text-sm text-muted-foreground mt-1">Vista de solo lectura sobre los datos de toda la plataforma.</p>
      </div>

      <Tabs defaultValue="grupos">
        <TabsList>
          <TabsTrigger value="grupos">Grupos ({grupos.length})</TabsTrigger>
          <TabsTrigger value="estudiantes">Estudiantes ({estudiantes.length})</TabsTrigger>
          <TabsTrigger value="alertas">Alertas ({alertas.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="grupos">
          <Card>
            <Table>
              <TableHeader><TableRow><TableHead>Nombre</TableHead><TableHead>Grado</TableHead><TableHead>Turno</TableHead><TableHead>Creado</TableHead></TableRow></TableHeader>
              <TableBody>
                {grupos.map(g => (
                  <TableRow key={g.id}>
                    <TableCell className="font-medium">{g.nombre}</TableCell>
                    <TableCell>{g.grado}</TableCell>
                    <TableCell>{g.turno}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{new Date(g.created_at).toLocaleDateString("es")}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        <TabsContent value="estudiantes">
          <Card>
            <Table>
              <TableHeader><TableRow><TableHead>Nombre</TableHead><TableHead>Apellido</TableHead><TableHead>Documento</TableHead><TableHead>Estado</TableHead></TableRow></TableHeader>
              <TableBody>
                {estudiantes.map(e => (
                  <TableRow key={e.id}>
                    <TableCell className="font-medium">{e.nombre}</TableCell>
                    <TableCell>{e.apellido}</TableCell>
                    <TableCell>{e.documento}</TableCell>
                    <TableCell>{e.estado}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        <TabsContent value="alertas">
          <Card>
            <Table>
              <TableHeader><TableRow><TableHead>Tipo</TableHead><TableHead>Nivel</TableHead><TableHead>Mensaje</TableHead><TableHead>Estado</TableHead></TableRow></TableHeader>
              <TableBody>
                {alertas.map(a => (
                  <TableRow key={a.id}>
                    <TableCell className="font-medium">{a.tipo}</TableCell>
                    <TableCell>{a.nivel}</TableCell>
                    <TableCell className="text-sm">{a.mensaje}</TableCell>
                    <TableCell>{a.estado}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminDatos;
