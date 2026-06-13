import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Users, GraduationCap, BookOpen, AlertTriangle, ShieldCheck, UserCheck } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Link } from "react-router-dom";

const Stat = ({ icon: Icon, label, value, tone }: any) => (
  <Card className="p-5">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-xs text-muted-foreground font-medium">{label}</p>
        <p className="text-3xl font-bold text-foreground mt-1">{value}</p>
      </div>
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${tone}`}>
        <Icon className="w-5 h-5" />
      </div>
    </div>
  </Card>
);

const AdminDashboard = () => {
  const [s, setS] = useState({ docentes: 0, admins: 0, grupos: 0, estudiantes: 0, actividades: 0, alertas: 0 });

  useEffect(() => {
    (async () => {
      const [d, a, g, e, act, al] = await Promise.all([
        supabase.from("user_roles").select("id", { count: "exact", head: true }).eq("role", "docente"),
        supabase.from("user_roles").select("id", { count: "exact", head: true }).eq("role", "admin"),
        supabase.from("grupos").select("id", { count: "exact", head: true }),
        supabase.from("estudiantes").select("id", { count: "exact", head: true }),
        supabase.from("actividades").select("id", { count: "exact", head: true }),
        supabase.from("alertas").select("id", { count: "exact", head: true }).eq("estado", "active"),
      ]);
      setS({
        docentes: d.count || 0, admins: a.count || 0,
        grupos: g.count || 0, estudiantes: e.count || 0,
        actividades: act.count || 0, alertas: al.count || 0,
      });
    })();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <ShieldCheck className="w-6 h-6 text-primary" /> Panel del Administrador
        </h1>
        <p className="text-sm text-muted-foreground mt-1">Métricas globales de toda la plataforma ClassKids.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <Stat icon={UserCheck} label="Docentes" value={s.docentes} tone="bg-primary/10 text-primary" />
        <Stat icon={ShieldCheck} label="Administradores" value={s.admins} tone="bg-accent/30 text-accent-foreground" />
        <Stat icon={Users} label="Grupos totales" value={s.grupos} tone="bg-info/10 text-info" />
        <Stat icon={GraduationCap} label="Estudiantes totales" value={s.estudiantes} tone="bg-primary/10 text-primary" />
        <Stat icon={BookOpen} label="Actividades" value={s.actividades} tone="bg-muted text-muted-foreground" />
        <Stat icon={AlertTriangle} label="Alertas activas" value={s.alertas} tone="bg-destructive/10 text-destructive" />
      </div>

      <Card className="p-6">
        <h2 className="font-semibold text-foreground mb-2">¿Cómo funciona la creación de usuarios?</h2>
        <ol className="space-y-2 text-sm text-muted-foreground list-decimal pl-5">
          <li>Vas a <Link to="/admin/usuarios" className="text-primary font-medium hover:underline">Usuarios</Link> y haces clic en "Invitar docente".</li>
          <li>Ingresas el correo del docente y el rol (docente o administrador).</li>
          <li>El sistema envía un correo de invitación con un enlace seguro al docente.</li>
          <li>El docente abre el enlace, define su contraseña y queda activo automáticamente.</li>
          <li>Tú puedes cambiar su rol o eliminarlo desde la misma pantalla.</li>
        </ol>
      </Card>
    </div>
  );
};

export default AdminDashboard;
