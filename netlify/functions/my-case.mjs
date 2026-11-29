// GET /api/my-case -> the logged-in user's latest application, with its document checks.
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
    let docs = [];
    if (c) docs = (await select("document_checks", `case_id=eq.${encodeURIComponent(c.case_id)}&select=kind,status,summary,created_at&order=created_at.asc`)) || [];
    return json({ case: c, documents: docs });
  } catch (e) {
    console.error(e);
    return json({ error: "Could not load your case" }, 502);
  }
};

export const config = { path: "/api/my-case" };
