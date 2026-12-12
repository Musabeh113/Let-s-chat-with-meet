// Our chat: "send-reset-code" Edge Function
// Emails a password reset code through Resend. Only the "account" function may
// call it (it creates the code, checks the email and limits how often), so a
// call without the server key is refused. Before, anyone could use it to send
// any text to any email address from the app's sender.
//
// Secrets it reads:
//   SUPABASE_SERVICE_ROLE_KEY (set by Supabase)
//   RESEND_API_KEY, RESEND_FROM_EMAIL (optional, default onboarding@resend.dev)

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

function sameSecret(a: string, b: string): boolean {
  if (!a || !b || a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "bad_request" }, 405);

  const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (!sameSecret(token, SERVICE_KEY)) return json({ error: "not_allowed" }, 403);

  try {
    const { username, email, code } = await req.json();
    const to = String(email ?? "").trim();
    const digits = String(code ?? "").trim();
    if (!/^\S+@\S+\.\S+$/.test(to) || !/^\d{4,10}$/.test(digits)) return json({ error: "bad_request" }, 400);
    const name = escapeHtml(String(username ?? "").slice(0, 60));

    const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
    const FROM_EMAIL = Deno.env.get("RESEND_FROM_EMAIL") || "onboarding@resend.dev";
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${RESEND_API_KEY}` },
      body: JSON.stringify({
        from: `دردشتنا Meet <${FROM_EMAIL}>`,
        to: [to],
        subject: `كود استعادة كلمة المرور: ${digits}`,
        html: `<div dir="rtl" style="font-family:Arial,sans-serif;padding:20px"><h2>كود التحقق: ${digits}</h2><p>أهلاً ${name}، الكود صالح لمدة ١٠ دقائق.</p></div>`,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return json({ error: (data as { message?: string }).message || "send_failed" }, res.status);
    return json({ success: true });
  } catch (err) {
    return json({ error: String((err as Error)?.message || err) }, 500);
  }
});
