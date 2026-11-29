// GET  /api/agreement?c=CASE&r=old|new            -> { status }            (tenant polling)
// GET  /api/agreement?c=CASE&r=old|new&t=TOKEN    -> full details           (landlord page)
// POST /api/agreement { c, r, t, name, accept }   -> marks it signed
import { getStore } from "@netlify/blobs";
import { json, tokenOk, validCase, validRole } from "../lib/shared.mjs";
import { update, safe } from "../lib/db.mjs";

export default async (req) => {
  const store = getStore("agreements");
  if (req.method === "GET") {
    const u = new URL(req.url);
    const c = u.searchParams.get("c"), r = u.searchParams.get("r"), t = u.searchParams.get("t");
    if (!validCase(c) || !validRole(r)) return json({ error: "Invalid case or role" }, 400);
    const a = await store.get(`${c}-${r}`, { type: "json" });
    if (!a) return json({ status: "none" });
    if (!t) return json({ status: a.status, signedAt: a.signedAt || null });
    if (!tokenOk(c, r, t)) return json({ error: "This link is not valid" }, 403);
    const { to, sends, via, ...pub } = a;
    return json(pub);
  }
  if (req.method === "POST") {
    let b;
    try { b = await req.json(); } catch { return json({ error: "Invalid JSON" }, 400); }
    const { c, r, t } = b || {};
    if (!validCase(c) || !validRole(r) || !tokenOk(c, r, t)) return json({ error: "This link is not valid" }, 403);
    const name = String(b.name || "").trim().slice(0, 80);
    if (name.length < 2 || !b.accept) return json({ error: "Type your name and tick the box to sign" }, 400);
    const key = `${c}-${r}`;
    const a = await store.get(key, { type: "json" });
    if (!a) return json({ error: "Agreement not found" }, 404);
    if (a.status !== "signed") {
      const at = new Date().toISOString();
      await store.setJSON(key, { ...a, status: "signed", signedName: name, signedAt: at });
      await safe(update("applications", { case_id: c }, { [`${r}_landlord_status`]: "signed", [`${r}_landlord_signed_name`]: name, [`${r}_landlord_signed_at`]: at }));
    }
    return json({ status: "signed" });
  }
  return json({ error: "Method not allowed" }, 405);
};

export const config = { path: "/api/agreement" };
