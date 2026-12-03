// POST /api/cancel-case  { case_id }
// Cancels the logged-in user's case: deletes its uploaded documents and its row in the database,
// so the user can start a new application. Only the owner of the case can do this.
import { json, validCase } from "../lib/shared.mjs";
import { requireUser } from "../lib/auth.mjs";
import { dbOn, caseOwner, remove, removeFolder } from "../lib/db.mjs";

export default async (req) => {
  if (req.method !== "POST") return json({ error: "Use POST" }, 405);
  const { user, error } = await requireUser(req);
  if (error) return error;
  let b;
  try { b = await req.json(); } catch { return json({ error: "Invalid JSON" }, 400); }
  const caseId = b && b.case_id;
  if (!validCase(caseId)) return json({ error: "Invalid case" }, 400);
  if (!dbOn()) return json({ deleted: false, case_id: caseId });
  try {
    const owner = await caseOwner(caseId);
    if (owner && owner !== user.id) return json({ error: "This case belongs to another account" }, 403);
    const files = await removeFolder("documents", `${user.id}/${caseId}`);
    if (owner) await remove("applications", { case_id: caseId, user_id: user.id });
    return json({ deleted: true, case_id: caseId, files });
  } catch (e) {
    console.error(e);
    return json({ error: "Could not delete the case" }, 502);
  }
};

export const config = { path: "/api/cancel-case" };
