import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useUserRole } from "@/hooks/useUserRole";
import { Button } from "@/components/ui/button";
import { GraduationCap, Bell, BarChart3, Users, Sparkles, ShieldCheck, ArrowRight, CheckCircle2, BookOpen, Quote } from "lucide-react";
import logoC from "@/assets/logo-ClassKids.png";

const Landing = () => {
  const { user } = useAuth();
  const { isAdmin } = useUserRole();
  const dashHref = user ? (isAdmin ? "/admin" : "/app") : "/auth";

  const features = [
    { icon: Users, title: "Gestión de grupos", desc: "Organiza tus cursos, grados y turnos en un solo lugar con datos siempre actualizados." },
    { icon: GraduationCap, title: "Seguimiento de estudiantes", desc: "Ficha académica completa, observaciones y trazabilidad por estudiante." },
    { icon: BookOpen, title: "Actividades y calificaciones", desc: "Registra evaluaciones y calcula promedios automáticamente con escala 0–5." },
    { icon: Bell, title: "Alertas tempranas", desc: "Detecta riesgo académico y dificultades de atención antes de que escalen." },
    { icon: BarChart3, title: "Análisis visual", desc: "Tableros con gráficos claros del rendimiento individual y grupal." },
    { icon: ShieldCheck, title: "Datos protegidos", desc: "Cada docente accede solo a sus grupos. Aislamiento estricto por RLS." },
  ];

  const steps = [
    { n: "01", title: "El administrador crea tu cuenta", desc: "Recibes una invitación al correo con un enlace seguro para activar tu acceso." },
    { n: "02", title: "Configuras grupos y estudiantes", desc: "Carga tu grado, turno y la lista de estudiantes en minutos." },
    { n: "03", title: "Registras actividades y notas", desc: "El sistema calcula promedios y detecta patrones de bajo rendimiento." },
    { n: "04", title: "Recibes alertas y actúas", desc: "ClassKids te avisa sobre riesgos y te muestra el historial completo." },
  ];

  const testimonials = [
    { name: "Marta R.", role: "Docente, 4° primaria", quote: "Identifico a tiempo a los niños que necesitan apoyo. Antes me tomaba semanas, ahora días." },
    { name: "Carlos M.", role: "Coordinador académico", quote: "Tener todo el seguimiento en un solo lugar cambió la manera en que tomamos decisiones." },
    { name: "Lucía P.", role: "Docente de apoyo TDAH", quote: "Las alertas tempranas son oro. El acompañamiento ahora es mucho más efectivo." },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <header className="sticky top-0 z-40 backdrop-blur-md bg-background/80 border-b border-border">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <img src={logoC} alt="ClassKids" className="w-9 h-9 rounded-lg" />
            <div className="leading-tight">
              <p className="font-bold text-foreground">ClassKids</p>
              <p className="text-[10px] text-muted-foreground -mt-0.5">Seguimiento Académico</p>
            </div>
          </Link>
          <nav className="hidden md:flex items-center gap-7 text-sm text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition">Características</a>
            <a href="#how" className="hover:text-foreground transition">Cómo funciona</a>
            <a href="#testimonios" className="hover:text-foreground transition">Testimonios</a>
          </nav>
          <div className="flex items-center gap-2">
            {!user && <Link to="/auth"><Button variant="ghost" size="sm">Iniciar sesión</Button></Link>}
            <Link to={dashHref}>
              <Button size="sm" className="gap-1.5">
                {user ? "Ir al panel" : "Comenzar"} <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_80%_60%_at_50%_-20%,hsl(var(--primary)/0.18),transparent)]" />
        <div className="max-w-7xl mx-auto px-6 pt-20 pb-24 grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-7">
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" /> Apoyo a la atención y rendimiento escolar
            </span>
            <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight text-foreground leading-[1.05]">
              Detecta a tiempo. <span className="text-primary">Acompaña mejor.</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-xl leading-relaxed">
              ClassKids es la plataforma para docentes que combina seguimiento académico,
              registro de observaciones y <strong className="text-foreground">alertas tempranas</strong> sobre
              dificultades atencionales y bajo rendimiento.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link to={dashHref}>
                <Button size="lg" className="gap-2 h-12 px-6 text-base">
                  Empezar ahora <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <a href="#how">
                <Button size="lg" variant="outline" className="h-12 px-6 text-base">Ver cómo funciona</Button>
              </a>
            </div>
            <div className="flex flex-wrap gap-5 pt-4 text-sm text-muted-foreground">
              {["Sin tarjeta", "Aislamiento por docente", "Soporte LatAm"].map(t => (
                <div key={t} className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-primary" />{t}</div>
              ))}
            </div>
          </div>

          {/* Visual */}
          <div className="relative">
            <div className="absolute -inset-6 bg-gradient-to-tr from-primary/15 via-accent/10 to-transparent rounded-3xl blur-2xl" />
            <div className="relative rounded-2xl border border-border bg-card shadow-2xl shadow-primary/10 overflow-hidden">
              <div className="flex items-center gap-1.5 px-4 py-3 border-b border-border bg-secondary/40">
                <span className="w-2.5 h-2.5 rounded-full bg-destructive/60" />
                <span className="w-2.5 h-2.5 rounded-full bg-accent/80" />
                <span className="w-2.5 h-2.5 rounded-full bg-primary/60" />
                <span className="ml-3 text-xs text-muted-foreground">classkids.app/dashboard</span>
              </div>
              <div className="p-6 space-y-4">
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { l: "Grupos", v: "8", c: "bg-primary/10 text-primary" },
                    { l: "Estudiantes", v: "247", c: "bg-info/10 text-info" },
                    { l: "Alertas", v: "5", c: "bg-destructive/10 text-destructive" },
                  ].map(s => (
                    <div key={s.l} className={`rounded-xl p-3 ${s.c}`}>
                      <p className="text-[11px] font-medium opacity-80">{s.l}</p>
                      <p className="text-2xl font-bold mt-1">{s.v}</p>
                    </div>
                  ))}
                </div>
                <div className="rounded-xl border border-border p-4">
                  <p className="text-xs text-muted-foreground mb-3">Rendimiento promedio del grupo</p>
                  <div className="flex items-end gap-2 h-24">
                    {[40, 65, 50, 78, 60, 88, 72].map((h, i) => (
                      <div key={i} className="flex-1 rounded-t bg-gradient-to-t from-primary to-primary/40" style={{ height: `${h}%` }} />
                    ))}
                  </div>
                </div>
                <div className="rounded-xl bg-destructive/5 border border-destructive/20 p-3 flex items-start gap-3">
                  <Bell className="w-4 h-4 text-destructive mt-0.5" />
                  <div className="text-xs">
                    <p className="font-semibold text-foreground">3 estudiantes en riesgo académico</p>
                    <p className="text-muted-foreground mt-0.5">Promedio &lt; 3.0 en últimas 2 actividades</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 border-t border-border bg-secondary/30">
        <div className="max-w-7xl mx-auto px-6">
          <div className="max-w-2xl mb-14">
            <p className="text-xs font-bold text-primary uppercase tracking-wider mb-3">Características</p>
            <h2 className="text-4xl font-bold text-foreground">Todo lo que necesitas para el seguimiento</h2>
            <p className="text-muted-foreground mt-3 text-lg">Cada módulo está pensado para que el docente reduzca trabajo administrativo y dedique más tiempo a sus estudiantes.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map(f => (
              <div key={f.title} className="group p-6 rounded-2xl border border-border bg-card hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5 transition-all">
                <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  <f.icon className="w-5 h-5 text-primary group-hover:text-primary-foreground" />
                </div>
                <h3 className="font-semibold text-foreground mb-1.5">{f.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <p className="text-xs font-bold text-primary uppercase tracking-wider mb-3">Cómo funciona</p>
            <h2 className="text-4xl font-bold text-foreground">Del registro a la decisión, en 4 pasos</h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
            {steps.map((s, i) => (
              <div key={s.n} className="relative p-6 rounded-2xl bg-card border border-border">
                <span className="text-5xl font-extrabold text-primary/15">{s.n}</span>
                <h3 className="font-semibold text-foreground mt-2">{s.title}</h3>
                <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{s.desc}</p>
                {i < steps.length - 1 && (
                  <ArrowRight className="hidden lg:block absolute -right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-primary/30" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonios" className="py-24 border-t border-border bg-secondary/30">
        <div className="max-w-7xl mx-auto px-6">
          <div className="max-w-2xl mb-14">
            <p className="text-xs font-bold text-primary uppercase tracking-wider mb-3">Testimonios</p>
            <h2 className="text-4xl font-bold text-foreground">Docentes que ya acompañan mejor</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-5">
            {testimonials.map(t => (
              <div key={t.name} className="p-6 rounded-2xl bg-card border border-border">
                <Quote className="w-7 h-7 text-primary/40" />
                <p className="text-foreground mt-4 leading-relaxed">"{t.quote}"</p>
                <div className="mt-5 pt-5 border-t border-border">
                  <p className="font-semibold text-foreground">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24">
        <div className="max-w-5xl mx-auto px-6">
          <div className="rounded-3xl bg-gradient-to-br from-primary to-primary/70 p-12 md:p-16 text-center text-primary-foreground relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,rgba(255,255,255,0.15),transparent)]" />
            <div className="relative">
              <h2 className="text-4xl md:text-5xl font-bold">Empieza a acompañar mejor hoy</h2>
              <p className="mt-4 text-primary-foreground/90 text-lg max-w-xl mx-auto">
                Solicita acceso a tu coordinación o ingresa con tu cuenta de docente.
              </p>
              <Link to={dashHref}>
                <Button size="lg" variant="secondary" className="mt-7 h-12 px-7 text-base gap-2">
                  {user ? "Ir al panel" : "Iniciar sesión"} <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-border py-10">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <img src={logoC} alt="ClassKids" className="w-7 h-7 rounded-md" />
            <span className="font-semibold text-foreground">ClassKids</span>
            <span className="opacity-60">— Seguimiento Académico</span>
          </div>
          <p>© {new Date().getFullYear()} ClassKids. Hecho con cuidado para docentes.</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
