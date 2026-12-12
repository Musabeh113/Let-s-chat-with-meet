// Our chat: "turn" Edge Function
// Hands out short-lived call relay (TURN) credentials from Metered, only to
// signed-in people and approved guests. The Metered API key stays here on the
// server instead of in the public page.
//
// Deploy with JWT verification OFF (the app uses the publishable key):
//   supabase functions deploy turn --no-verify-jwt
//
// Secrets it reads:
//   SUPABASE_URL, SUPABASE_ANON_KEY (set by Supabase)
//   METERED_API_KEY   your Metered API key (make a new one, the old one was public)
//   METERED_DOMAIN    your Metered app domain, for example "dardashatna.metered.live"

import { createClient } from "npm:@supabase/supabase-js@2";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
const METERED_API_KEY = Deno.env.get("METERED_API_KEY") || "";
const METERED_DOMAIN = (Deno.env.get("METERED_DOMAIN") || "").replace(/^https?:\/\//, "").replace(/\/+$/, "");

const reply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return reply({ ok: false, error: "bad_request" }, 405);
  const auth = req.headers.get("Authorization") || "";
  if (!/^Bearer\s+\S+/.test(auth)) return reply({ ok: false, error: "not_signed_in" }, 401);

  const user = createClient(SUPABASE_URL, ANON_KEY, {
    global: { headers: { Authorization: auth } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: who } = await user.auth.getUser(auth.replace(/^Bearer\s+/, ""));
  if (!who?.user) return reply({ ok: false, error: "not_signed_in" }, 401);
  const { data: allowed, error } = await user.rpc("can_use_turn");
  if (error || allowed !== true) return reply({ ok: false, error: "not_allowed" }, 403);

  if (!METERED_API_KEY || !METERED_DOMAIN) return reply({ ok: false, error: "not_configured" }, 500);
  const res = await fetch(
    `https://${METERED_DOMAIN}/api/v1/turn/credentials?apiKey=${encodeURIComponent(METERED_API_KEY)}`,
  );
  if (!res.ok) return reply({ ok: false, error: "relay_unavailable" }, 502);
  const list = await res.json();
  if (!Array.isArray(list)) return reply({ ok: false, error: "relay_unavailable" }, 502);
  return reply({ ok: true, iceServers: list });
});
