
CREATE TABLE public.observaciones (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  estudiante_id UUID NOT NULL REFERENCES public.estudiantes(id) ON DELETE CASCADE,
  tipo TEXT NOT NULL DEFAULT 'academica',
  contenido TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.observaciones ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own observaciones" ON public.observaciones
  FOR SELECT TO authenticated
  USING (estudiante_id IN (
    SELECT e.id FROM estudiantes e
    WHERE e.grupo_id IN (SELECT g.id FROM grupos g WHERE g.user_id = auth.uid())
  ));

CREATE POLICY "Users can insert own observaciones" ON public.observaciones
  FOR INSERT TO authenticated
  WITH CHECK (estudiante_id IN (
    SELECT e.id FROM estudiantes e
    WHERE e.grupo_id IN (SELECT g.id FROM grupos g WHERE g.user_id = auth.uid())
  ));

CREATE POLICY "Users can update own observaciones" ON public.observaciones
  FOR UPDATE TO authenticated
  USING (estudiante_id IN (
    SELECT e.id FROM estudiantes e
    WHERE e.grupo_id IN (SELECT g.id FROM grupos g WHERE g.user_id = auth.uid())
  ));

CREATE POLICY "Users can delete own observaciones" ON public.observaciones
  FOR DELETE TO authenticated
  USING (estudiante_id IN (
    SELECT e.id FROM estudiantes e
    WHERE e.grupo_id IN (SELECT g.id FROM grupos g WHERE g.user_id = auth.uid())
  ));

CREATE TRIGGER update_observaciones_updated_at
  BEFORE UPDATE ON public.observaciones
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();
