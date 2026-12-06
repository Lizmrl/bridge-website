// GET /api/config -> public Supabase Auth settings for the browser (publishable key only).
import { json, env } from "../lib/shared.mjs";

export default async () => {
  const url = env("SUPABASE_URL"), key = env("SUPABASE_PUBLISHABLE_KEY");
  return json(url && key ? { auth: true, url, key } : { auth: false });
};

export const config = { path: "/api/config" };
