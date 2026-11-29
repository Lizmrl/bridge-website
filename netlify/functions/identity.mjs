// Identity check with Stripe Identity (ID document + selfie). Works in Stripe test mode with test keys.
// POST /api/identity { case }        -> { client_secret, id }   start a verification for the logged-in user
// GET  /api/identity?id=vs_...       -> { status }              verified | processing | requires_input | canceled
import { json, env, validCase } from "../lib/shared.mjs";
import { requireUser } from "../lib/auth.mjs";

const stripe = (path, { method = "GET", form } = {}) =>
  fetch("https://api.stripe.com/v1/" + path, {
    method,
    headers: { Authorization: `Bearer ${env("STRIPE_SECRET_KEY")}`, "content-type": "application/x-www-form-urlencoded" },
    body: form ? new URLSearchParams(form).toString() : undefined,
  }).then(async (r) => { const j = await r.json(); if (!r.ok) throw new Error(j.error?.message || "Stripe " + r.status); return j; });

export default async (req) => {
  if (!env("STRIPE_SECRET_KEY")) return json({ error: "Identity check not configured" }, 503);
  const { user, error } = await requireUser(req);
  if (error) return error;
  try {
    if (req.method === "POST") {
      let b = {};
      try { b = await req.json(); } catch {}
      const form = {
        type: "document",
        "options[document][require_matching_selfie]": "true",
        "options[document][allowed_types][0]": "id_card",
        "options[document][allowed_types][1]": "passport",
        "options[document][allowed_types][2]": "driving_license",
        "metadata[user_id]": user.id,
        client_reference_id: user.id,
      };
      if (validCase(b.case)) form["metadata[case_id]"] = b.case;
      const s = await stripe("identity/verification_sessions", { method: "POST", form });
      return json({ id: s.id, client_secret: s.client_secret, livemode: s.livemode });
    }
    if (req.method === "GET") {
      const id = new URL(req.url).searchParams.get("id") || "";
      if (!/^vs_[A-Za-z0-9]+$/.test(id)) return json({ error: "Invalid id" }, 400);
      const s = await stripe("identity/verification_sessions/" + id);
      if (s.metadata?.user_id !== user.id) return json({ error: "Not your verification" }, 403);
      return json({ status: s.status, livemode: s.livemode, error: s.last_error?.reason || null });
    }
    return json({ error: "Method not allowed" }, 405);
  } catch (e) {
    console.error(e);
    return json({ error: String(e.message || e).slice(0, 200) }, 502);
  }
};

export const config = { path: "/api/identity" };
