
-- Tabla de materias (asignaturas)
CREATE TABLE public.materias (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  nombre TEXT NOT NULL,
  user_id UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.materias ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own materias" ON public.materias
  FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Users can insert own materias" ON public.materias
  FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can update own materias" ON public.materias
  FOR UPDATE TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Users can delete own materias" ON public.materias
  FOR DELETE TO authenticated USING (user_id = auth.uid());

CREATE TRIGGER update_materias_updated_at
  BEFORE UPDATE ON public.materias FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Tabla de asignaciones (docente-materia-grupo)
CREATE TABLE public.asignaciones (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  materia_id UUID NOT NULL REFERENCES public.materias(id) ON DELETE CASCADE,
  grupo_id UUID NOT NULL REFERENCES public.grupos(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, materia_id, grupo_id)
);

ALTER TABLE public.asignaciones ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own asignaciones" ON public.asignaciones
  FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Users can insert own asignaciones" ON public.asignaciones
  FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can update own asignaciones" ON public.asignaciones
  FOR UPDATE TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Users can delete own asignaciones" ON public.asignaciones
  FOR DELETE TO authenticated USING (user_id = auth.uid());

CREATE TRIGGER update_asignaciones_updated_at
  BEFORE UPDATE ON public.asignaciones FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Agregar materia_id a actividades (nullable para no romper datos existentes)
ALTER TABLE public.actividades ADD COLUMN materia_id UUID REFERENCES public.materias(id) ON DELETE SET NULL;
