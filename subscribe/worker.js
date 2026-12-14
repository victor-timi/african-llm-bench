// Adds an email to the Resend contacts list for run updates. Deployed as a Cloudflare Worker
// beside the static site, so the Resend key never reaches the browser.
// Secrets: RESEND_API_KEY, RESEND_SEGMENT_ID (optional). Variable: ALLOWED_ORIGIN (the site's origin).

const API = "https://api.resend.com";
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const reply = (status, body, origin) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "access-control-allow-origin": origin, vary: "origin" },
  });

async function resend(env, path, body) {
  return fetch(`${API}${path}`, {
    method: "POST",
    headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

export default {
  async fetch(request, env) {
    const origin = env.ALLOWED_ORIGIN;
    if (request.headers.get("origin") !== origin) return reply(403, { error: "origin" }, origin);
    if (request.method === "OPTIONS") {
      return new Response(null, { headers: { "access-control-allow-origin": origin, "access-control-allow-methods": "POST", "access-control-allow-headers": "content-type" } });
    }
    if (request.method !== "POST") return reply(405, { error: "method" }, origin);

    const { email, website } = await request.json().catch(() => ({}));
    if (website) return reply(200, { ok: true }, origin);
    if (typeof email !== "string" || email.length > 254 || !EMAIL.test(email)) return reply(400, { error: "email" }, origin);

    const created = await resend(env, "/contacts", { email, unsubscribed: false });
    if (!created.ok && created.status !== 409) return reply(502, { error: "service" }, origin);
    if (env.RESEND_SEGMENT_ID) await resend(env, `/contacts/${encodeURIComponent(email)}/segments/${env.RESEND_SEGMENT_ID}`, {});
    return reply(200, { ok: true }, origin);
  },
};
