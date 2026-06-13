
-- Add user_id to grupos table
ALTER TABLE public.grupos ADD COLUMN user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;

-- Drop all existing permissive policies on all tables
DROP POLICY IF EXISTS "Grupos are viewable by everyone" ON public.grupos;
DROP POLICY IF EXISTS "Grupos can be inserted by anyone" ON public.grupos;
DROP POLICY IF EXISTS "Grupos can be updated by anyone" ON public.grupos;
DROP POLICY IF EXISTS "Grupos can be deleted by anyone" ON public.grupos;

DROP POLICY IF EXISTS "Estudiantes are viewable by everyone" ON public.estudiantes;
DROP POLICY IF EXISTS "Estudiantes can be inserted by anyone" ON public.estudiantes;
DROP POLICY IF EXISTS "Estudiantes can be updated by anyone" ON public.estudiantes;
DROP POLICY IF EXISTS "Estudiantes can be deleted by anyone" ON public.estudiantes;

DROP POLICY IF EXISTS "Actividades are viewable by everyone" ON public.actividades;
DROP POLICY IF EXISTS "Actividades can be inserted by anyone" ON public.actividades;
DROP POLICY IF EXISTS "Actividades can be updated by anyone" ON public.actividades;
DROP POLICY IF EXISTS "Actividades can be deleted by anyone" ON public.actividades;

DROP POLICY IF EXISTS "Calificaciones are viewable by everyone" ON public.calificaciones;
DROP POLICY IF EXISTS "Calificaciones can be inserted by anyone" ON public.calificaciones;
DROP POLICY IF EXISTS "Calificaciones can be updated by anyone" ON public.calificaciones;
DROP POLICY IF EXISTS "Calificaciones can be deleted by anyone" ON public.calificaciones;

DROP POLICY IF EXISTS "Alertas are viewable by everyone" ON public.alertas;
DROP POLICY IF EXISTS "Alertas can be inserted by anyone" ON public.alertas;
DROP POLICY IF EXISTS "Alertas can be updated by anyone" ON public.alertas;
DROP POLICY IF EXISTS "Alertas can be deleted by anyone" ON public.alertas;

-- Grupos: user can only see/manage their own groups
CREATE POLICY "Users can view own grupos" ON public.grupos FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Users can insert own grupos" ON public.grupos FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can update own grupos" ON public.grupos FOR UPDATE TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Users can delete own grupos" ON public.grupos FOR DELETE TO authenticated USING (user_id = auth.uid());

-- Estudiantes: user can see students in their own groups
CREATE POLICY "Users can view own estudiantes" ON public.estudiantes FOR SELECT TO authenticated USING (grupo_id IN (SELECT id FROM public.grupos WHERE user_id = auth.uid()));
CREATE POLICY "Users can insert own estudiantes" ON public.estudiantes FOR INSERT TO authenticated WITH CHECK (grupo_id IN (SELECT id FROM public.grupos WHERE user_id = auth.uid()));
CREATE POLICY "Users can update own estudiantes" ON public.estudiantes FOR UPDATE TO authenticated USING (grupo_id IN (SELECT id FROM public.grupos WHERE user_id = auth.uid()));
CREATE POLICY "Users can delete own estudiantes" ON public.estudiantes FOR DELETE TO authenticated USING (grupo_id IN (SELECT id FROM public.grupos WHERE user_id = auth.uid()));

-- Actividades: user can see activities in their own groups
CREATE POLICY "Users can view own actividades" ON public.actividades FOR SELECT TO authenticated USING (grupo_id IN (SELECT id FROM public.grupos WHERE user_id = auth.uid()));
CREATE POLICY "Users can insert own actividades" ON public.actividades FOR INSERT TO authenticated WITH CHECK (grupo_id IN (SELECT id FROM public.grupos WHERE user_id = auth.uid()));
CREATE POLICY "Users can update own actividades" ON public.actividades FOR UPDATE TO authenticated USING (grupo_id IN (SELECT id FROM public.grupos WHERE user_id = auth.uid()));
CREATE POLICY "Users can delete own actividades" ON public.actividades FOR DELETE TO authenticated USING (grupo_id IN (SELECT id FROM public.grupos WHERE user_id = auth.uid()));

-- Calificaciones: user can see grades for students in their own groups
CREATE POLICY "Users can view own calificaciones" ON public.calificaciones FOR SELECT TO authenticated USING (estudiante_id IN (SELECT id FROM public.estudiantes WHERE grupo_id IN (SELECT id FROM public.grupos WHERE user_id = auth.uid())));
CREATE POLICY "Users can insert own calificaciones" ON public.calificaciones FOR INSERT TO authenticated WITH CHECK (estudiante_id IN (SELECT id FROM public.estudiantes WHERE grupo_id IN (SELECT id FROM public.grupos WHERE user_id = auth.uid())));
CREATE POLICY "Users can update own calificaciones" ON public.calificaciones FOR UPDATE TO authenticated USING (estudiante_id IN (SELECT id FROM public.estudiantes WHERE grupo_id IN (SELECT id FROM public.grupos WHERE user_id = auth.uid())));
CREATE POLICY "Users can delete own calificaciones" ON public.calificaciones FOR DELETE TO authenticated USING (estudiante_id IN (SELECT id FROM public.estudiantes WHERE grupo_id IN (SELECT id FROM public.grupos WHERE user_id = auth.uid())));

-- Alertas: user can see alerts for students in their own groups
CREATE POLICY "Users can view own alertas" ON public.alertas FOR SELECT TO authenticated USING (estudiante_id IN (SELECT id FROM public.estudiantes WHERE grupo_id IN (SELECT id FROM public.grupos WHERE user_id = auth.uid())));
CREATE POLICY "Users can insert own alertas" ON public.alertas FOR INSERT TO authenticated WITH CHECK (estudiante_id IN (SELECT id FROM public.estudiantes WHERE grupo_id IN (SELECT id FROM public.grupos WHERE user_id = auth.uid())));
CREATE POLICY "Users can update own alertas" ON public.alertas FOR UPDATE TO authenticated USING (estudiante_id IN (SELECT id FROM public.estudiantes WHERE grupo_id IN (SELECT id FROM public.grupos WHERE user_id = auth.uid())));
CREATE POLICY "Users can delete own alertas" ON public.alertas FOR DELETE TO authenticated USING (estudiante_id IN (SELECT id FROM public.estudiantes WHERE grupo_id IN (SELECT id FROM public.grupos WHERE user_id = auth.uid())));
