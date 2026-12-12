// Our chat: "notify" Edge Function
// Sends a call or invite notification to someone's phone, but only to a
// friend or someone you share a group with, and with your real name as the
// sender. It then asks the existing "send-call-push" function to deliver it,
// using the server key, so nobody can ring strangers or pretend to be someone.
//
// Deploy with JWT verification OFF (the app uses the publishable key):
//   supabase functions deploy notify --no-verify-jwt
//
// Secrets it reads (Supabase sets them for you):
//   SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY
//   PUSH_FUNCTION (optional, default "send-call-push")

import { createClient } from "npm:@supabase/supabase-js@2";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const PUSH_FUNCTION = Deno.env.get("PUSH_FUNCTION") || "send-call-push";
const MAX_PER_MINUTE = 20;

const admin = createClient(SUPABASE_URL, SERVICE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const reply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return reply({ ok: false, error: "bad_request" }, 405);
  const auth = req.headers.get("Authorization") || "";
  if (!/^Bearer\s+\S+/.test(auth)) return reply({ ok: false, error: "not_signed_in" }, 401);

  let body: Record<string, unknown> = {};
  try { body = await req.json(); } catch { /* empty body */ }
  const target = String(body.target_code ?? "").trim().toUpperCase();
  const title = String(body.title ?? "").replace(/\s+/g, " ").trim().slice(0, 60);
  if (!/^[A-Z]+-[A-Z0-9]{3,20}$/.test(target)) return reply({ ok: false, error: "bad_request" }, 400);

  const user = createClient(SUPABASE_URL, ANON_KEY, {
    global: { headers: { Authorization: auth } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: who } = await user.auth.getUser(auth.replace(/^Bearer\s+/, ""));
  if (!who?.user) return reply({ ok: false, error: "not_signed_in" }, 401);

  const { data: rows, error } = await user.rpc("can_notify", { p_target_code: target });
  const row = Array.isArray(rows) ? rows[0] : rows;
  if (error || !row?.ok) return reply({ ok: false, error: "not_allowed" }, 403);

  // Rate limit: a few rings a minute per person
  const since = new Date(Date.now() - 60_000).toISOString();
  const { count } = await admin.from("notify_log").select("id", { count: "exact", head: true })
    .eq("auth_id", who.user.id).gte("at", since);
  if ((count ?? 0) >= MAX_PER_MINUTE) return reply({ ok: false, error: "too_many" }, 429);
  await admin.from("notify_log").insert({ auth_id: who.user.id });
  await admin.from("notify_log").delete().lt("at", new Date(Date.now() - 86_400_000).toISOString());

  const sender = String(row.sender || "Our chat");
  const { error: pushErr } = await admin.functions.invoke(PUSH_FUNCTION, {
    body: {
      target_code: target,
      caller_name: title ? `${sender}: ${title}` : sender,
      caller_code: String(row.sender_code || ""),
    },
  });
  if (pushErr) return reply({ ok: false, error: "push_failed" }, 502);
  return reply({ ok: true });
});
