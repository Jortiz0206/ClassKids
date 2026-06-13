
-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- ==================== GRUPOS ====================
CREATE TABLE public.grupos (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  nombre TEXT NOT NULL,
  grado TEXT NOT NULL,
  turno TEXT NOT NULL CHECK (turno IN ('Matutino', 'Vespertino')),
  color TEXT NOT NULL DEFAULT 'hsl(var(--primary))',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.grupos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Grupos are viewable by everyone" ON public.grupos FOR SELECT USING (true);
CREATE POLICY "Grupos can be inserted by anyone" ON public.grupos FOR INSERT WITH CHECK (true);
CREATE POLICY "Grupos can be updated by anyone" ON public.grupos FOR UPDATE USING (true);
CREATE POLICY "Grupos can be deleted by anyone" ON public.grupos FOR DELETE USING (true);

CREATE TRIGGER update_grupos_updated_at
  BEFORE UPDATE ON public.grupos
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ==================== ESTUDIANTES ====================
CREATE TABLE public.estudiantes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  nombre TEXT NOT NULL,
  apellido TEXT NOT NULL,
  grupo_id UUID NOT NULL REFERENCES public.grupos(id) ON DELETE CASCADE,
  asistencia NUMERIC NOT NULL DEFAULT 100,
  estado TEXT NOT NULL DEFAULT 'activo' CHECK (estado IN ('activo', 'en riesgo', 'crítico')),
  tendencia TEXT NOT NULL DEFAULT 'stable' CHECK (tendencia IN ('up', 'down', 'stable')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.estudiantes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Estudiantes are viewable by everyone" ON public.estudiantes FOR SELECT USING (true);
CREATE POLICY "Estudiantes can be inserted by anyone" ON public.estudiantes FOR INSERT WITH CHECK (true);
CREATE POLICY "Estudiantes can be updated by anyone" ON public.estudiantes FOR UPDATE USING (true);
CREATE POLICY "Estudiantes can be deleted by anyone" ON public.estudiantes FOR DELETE USING (true);

CREATE TRIGGER update_estudiantes_updated_at
  BEFORE UPDATE ON public.estudiantes
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ==================== ACTIVIDADES ====================
CREATE TABLE public.actividades (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  titulo TEXT NOT NULL,
  descripcion TEXT,
  tipo TEXT NOT NULL CHECK (tipo IN ('tarea', 'examen', 'proyecto', 'participación')),
  grupo_id UUID NOT NULL REFERENCES public.grupos(id) ON DELETE CASCADE,
  fecha_entrega DATE NOT NULL,
  estado TEXT NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'en progreso', 'completada', 'vencida')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.actividades ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Actividades are viewable by everyone" ON public.actividades FOR SELECT USING (true);
CREATE POLICY "Actividades can be inserted by anyone" ON public.actividades FOR INSERT WITH CHECK (true);
CREATE POLICY "Actividades can be updated by anyone" ON public.actividades FOR UPDATE USING (true);
CREATE POLICY "Actividades can be deleted by anyone" ON public.actividades FOR DELETE USING (true);

CREATE TRIGGER update_actividades_updated_at
  BEFORE UPDATE ON public.actividades
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ==================== CALIFICACIONES ====================
CREATE TABLE public.calificaciones (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  estudiante_id UUID NOT NULL REFERENCES public.estudiantes(id) ON DELETE CASCADE,
  actividad_id UUID NOT NULL REFERENCES public.actividades(id) ON DELETE CASCADE,
  calificacion NUMERIC NOT NULL CHECK (calificacion >= 0 AND calificacion <= 100),
  entregado BOOLEAN NOT NULL DEFAULT false,
  fecha_entrega TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(estudiante_id, actividad_id)
);

ALTER TABLE public.calificaciones ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Calificaciones are viewable by everyone" ON public.calificaciones FOR SELECT USING (true);
CREATE POLICY "Calificaciones can be inserted by anyone" ON public.calificaciones FOR INSERT WITH CHECK (true);
CREATE POLICY "Calificaciones can be updated by anyone" ON public.calificaciones FOR UPDATE USING (true);
CREATE POLICY "Calificaciones can be deleted by anyone" ON public.calificaciones FOR DELETE USING (true);

CREATE TRIGGER update_calificaciones_updated_at
  BEFORE UPDATE ON public.calificaciones
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ==================== ALERTAS ====================
CREATE TABLE public.alertas (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  estudiante_id UUID NOT NULL REFERENCES public.estudiantes(id) ON DELETE CASCADE,
  tipo TEXT NOT NULL CHECK (tipo IN ('critical', 'declining', 'low_grade', 'attendance')),
  estado TEXT NOT NULL DEFAULT 'active' CHECK (estado IN ('active', 'reviewed', 'resolved')),
  mensaje TEXT NOT NULL,
  detalle TEXT,
  prioridad TEXT NOT NULL DEFAULT 'media' CHECK (prioridad IN ('alta', 'media', 'baja')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.alertas ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Alertas are viewable by everyone" ON public.alertas FOR SELECT USING (true);
CREATE POLICY "Alertas can be inserted by anyone" ON public.alertas FOR INSERT WITH CHECK (true);
CREATE POLICY "Alertas can be updated by anyone" ON public.alertas FOR UPDATE USING (true);
CREATE POLICY "Alertas can be deleted by anyone" ON public.alertas FOR DELETE USING (true);

CREATE TRIGGER update_alertas_updated_at
  BEFORE UPDATE ON public.alertas
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
