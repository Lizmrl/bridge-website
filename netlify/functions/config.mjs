// GET /api/config -> public settings the browser needs to talk to Supabase Auth (publishable key only).
import { json, env } from "../lib/shared.mjs";

export default async () => {
  const url = env("SUPABASE_URL"), key = env("SUPABASE_PUBLISHABLE_KEY");
  if (!url || !key) return json({ auth: false });
  return json({ auth: true, url, key });
};

export const config = { path: "/api/config" };
