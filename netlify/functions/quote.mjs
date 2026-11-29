// POST /api/quote  { oldDeposit, newDeposit, city, years, late } -> the price for this case (no risk details)
import { json } from "../lib/shared.mjs";
import { quote } from "../lib/pricing.mjs";

export default async (req) => {
  if (req.method !== "POST") return json({ error: "Use POST" }, 405);
  let b;
  try { b = await req.json(); } catch { return json({ error: "Invalid JSON" }, 400); }
  const { _risk, ...pub } = quote(b || {});
  return json(pub);
};

export const config = { path: "/api/quote" };
