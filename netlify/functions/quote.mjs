// POST /api/quote  { oldDeposit, newDeposit, city, years, profile? } -> the price for this case (no risk details)
// Without a credit profile it also returns the fee range for a strong and a weak credit profile.
import { json } from "../lib/shared.mjs";
import { quote, feeRange } from "../lib/pricing.mjs";

export default async (req) => {
  if (req.method !== "POST") return json({ error: "Use POST" }, 405);
  let b;
  try { b = await req.json(); } catch { return json({ error: "Invalid JSON" }, 400); }
  b = b && typeof b === "object" ? b : {};
  const args = { oldDeposit: b.oldDeposit, newDeposit: b.newDeposit, city: b.city, years: b.years, late: 0,
                 damageEur: b.profile?.known_damage === "yes" ? b.profile?.damage_eur : 0 };
  const profile = b.profile && typeof b.profile === "object" ? b.profile : null;
  const { _risk, ...pub } = quote({ ...args, profile });
  if (!profile) pub.fee_range = feeRange(args);
  return json(pub);
};

export const config = { path: "/api/quote" };
