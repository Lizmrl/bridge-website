// GET /api/config -> public settings for the browser: Supabase Auth and Stripe Identity (publishable keys only).
import { json, env } from "../lib/shared.mjs";

export default async () => {
  const url = env("SUPABASE_URL"), key = env("SUPABASE_PUBLISHABLE_KEY");
  const stripe = env("STRIPE_PUBLISHABLE_KEY") && env("STRIPE_SECRET_KEY") ? env("STRIPE_PUBLISHABLE_KEY") : null;
  if (!url || !key) return json({ auth: false, stripe });
  return json({ auth: true, url, key, stripe });
};

export const config = { path: "/api/config" };
