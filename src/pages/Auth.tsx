import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import { Mail, Lock, ArrowRight } from "lucide-react";
import logoC from "@/assets/logo-ClassKids.png";

const Auth = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showReset, setShowReset] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      toast.error(error.message === "Invalid login credentials"
        ? "Credenciales inválidas"
        : error.message === "Email not confirmed"
        ? "Confirma tu email antes de iniciar sesión"
        : error.message);
    }
    setLoading(false);
  };


  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) { toast.error("Ingresa tu email"); return; }
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) { toast.error(error.message); }
    else { toast.success("Revisa tu correo para restablecer tu contraseña"); setShowReset(false); }
    setLoading(false);
  };

  if (showReset) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 space-y-6">
            <div className="text-center space-y-2">
              <img src={logoC} alt="ClassKids" className="w-14 h-14 mx-auto rounded-xl" />
              <h1 className="text-2xl font-bold text-foreground">Restablecer contraseña</h1>
              <p className="text-sm text-muted-foreground">Ingresa tu email para recibir un enlace</p>
            </div>
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="reset-email">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input id="reset-email" type="email" placeholder="docente@escuela.edu" className="pl-10" value={email} onChange={(e) => setEmail(e.target.value)} required />
                </div>
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Enviando..." : "Enviar enlace"}
              </Button>
              <button type="button" onClick={() => setShowReset(false)} className="w-full text-sm text-muted-foreground hover:text-foreground transition-colors">
                Volver al inicio de sesión
              </button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardContent className="p-8 space-y-6">
          <div className="text-center space-y-2">
            <img src={logoC} alt="ClassKids" className="w-14 h-14 mx-auto rounded-xl" />
            <h1 className="text-2xl font-bold text-foreground">ClassKids</h1>
            <p className="text-sm text-muted-foreground">
              Inicia sesión en tu cuenta
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input id="email" type="email" placeholder="docente@escuela.edu" className="pl-10" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Contraseña</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input id="password" type="password" placeholder="••••••••" className="pl-10" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
              </div>
            </div>

            <button type="button" onClick={() => setShowReset(true)} className="text-xs text-primary hover:underline">
              ¿Olvidaste tu contraseña?
            </button>

            <Button type="submit" className="w-full gap-2" disabled={loading}>
              {loading ? "Cargando..." : "Iniciar sesión"}
              <ArrowRight className="w-4 h-4" />
            </Button>
          </form>

          <div className="text-center">
            <p className="text-xs text-muted-foreground">
              Las cuentas son creadas por el administrador. Si necesitas acceso, contacta a la coordinación de tu institución.
            </p>
          </div>

        </CardContent>
      </Card>
    </div>
  );
};

export default Auth;