// Verifies the logged-in user from the "Authorization: Bearer <access token>" header using Supabase Auth.
import { env, json } from "./shared.mjs";

export const authOn = () => !!(env("SUPABASE_URL") && env("SUPABASE_PUBLISHABLE_KEY"));

export async function getUser(req) {
  const h = req.headers.get("authorization") || "";
  const tok = h.startsWith("Bearer ") ? h.slice(7) : "";
  if (!tok || !authOn()) return null;
  try {
    const r = await fetch(`${env("SUPABASE_URL").replace(/\/$/, "")}/auth/v1/user`, {
      headers: { apikey: env("SUPABASE_PUBLISHABLE_KEY"), Authorization: `Bearer ${tok}` },
    });
    if (!r.ok) return null;
    const u = await r.json();
    return u && u.id ? u : null;
  } catch { return null; }
}

// Returns the user, or a 401 Response the caller should return.
export async function requireUser(req) {
  if (!authOn()) return { error: json({ error: "Accounts are not set up on this site yet" }, 503) };
  const user = await getUser(req);
  if (!user) return { error: json({ error: "Please log in again" }, 401) };
  return { user };
}
