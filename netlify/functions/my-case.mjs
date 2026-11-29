// GET /api/my-case -> the logged-in user's latest application.
import { json } from "../lib/shared.mjs";
import { requireUser } from "../lib/auth.mjs";
import { dbOn, select } from "../lib/db.mjs";

export default async (req) => {
  const { user, error } = await requireUser(req);
  if (error) return error;
  if (!dbOn()) return json({ case: null });
  try {
    const rows = await select("applications", `user_id=eq.${user.id}&order=created_at.desc&limit=1`);
    const c = rows && rows[0] ? rows[0] : null;
    // internal risk figures stay on the server
    if (c) for (const k of ["pricing", "credit_pd", "predicted_refund_months", "predicted_deduction_share"]) delete c[k];
    return json({ case: c });
  } catch (e) {
    console.error(e);
    return json({ error: "Could not load your case" }, 502);
  }
};

export const config = { path: "/api/my-case" };
