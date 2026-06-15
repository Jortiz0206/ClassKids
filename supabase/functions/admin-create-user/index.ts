// @ts-nocheck
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

   try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY") ?? Deno.env.get("SUPABASE_PUBLISHABLE_KEY")!;

    const authHeader = req.headers.get("Authorization") ?? "";
    const jwt = authHeader.replace("Bearer ", "");
    if (!jwt) throw new Error("No autenticado");

    // Verify caller is admin
    const userClient = createClient(SUPABASE_URL, ANON_KEY, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userData, error: userErr } = await userClient.auth.getUser();
    if (userErr || !userData.user) throw new Error("Sesión inválida");

    const admin = createClient(SUPABASE_URL, SERVICE_ROLE);
    const { data: isAdmin, error: roleErr } = await admin.rpc("has_role", {
      _user_id: userData.user.id,
      _role: "admin",
    });
    if (roleErr) throw roleErr;
    if (!isAdmin) throw new Error("Acceso denegado: se requiere rol administrador");

    const body = await req.json();
    const { action, email, role, target_user_id } = body;

    if (action === "invite") {
      if (!email) throw new Error("Email requerido");
      const redirectTo = req.headers.get("origin") ?? undefined;
      const { data, error } = await admin.auth.admin.inviteUserByEmail(email, {
        redirectTo: redirectTo ? `${redirectTo}/auth` : undefined,
      });
      if (error) throw error;

      // Set role (default docente) — overwrite any default created by trigger
      const finalRole = role === "admin" ? "admin" : "docente";
      await admin.from("user_roles").delete().eq("user_id", data.user.id);
      await admin.from("user_roles").insert({ user_id: data.user.id, role: finalRole });

      return new Response(JSON.stringify({ ok: true, user: data.user }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "update_role") {
      if (!target_user_id || !role) throw new Error("Parámetros faltantes");
      if (target_user_id === userData.user.id) throw new Error("No puedes cambiar tu propio rol");
      await admin.from("user_roles").delete().eq("user_id", target_user_id);
      await admin.from("user_roles").insert({ user_id: target_user_id, role });
      return new Response(JSON.stringify({ ok: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "delete") {
      if (!target_user_id) throw new Error("ID requerido");
      if (target_user_id === userData.user.id) throw new Error("No puedes eliminarte a ti mismo");
      const { error } = await admin.auth.admin.deleteUser(target_user_id);
      if (error) throw error;
      return new Response(JSON.stringify({ ok: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    throw new Error("Acción desconocida");
  } catch (e) {
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
