// Tiny Supabase (Postgres) client over its REST API. If the database isn't configured, every call is a no-op.
import { env } from "./shared.mjs";

export const dbOn = () => !!(env("SUPABASE_URL") && env("SUPABASE_SECRET_KEY"));

async function call(path, { method = "GET", body, prefer } = {}) {
  if (!dbOn()) return null;
  const key = env("SUPABASE_SECRET_KEY");
  const headers = { apikey: key, "content-type": "application/json" };
  if (key.startsWith("eyJ")) headers.Authorization = `Bearer ${key}`; // legacy service_role JWT
  if (prefer) headers.Prefer = prefer;
  const r = await fetch(`${env("SUPABASE_URL").replace(/\/$/, "")}/rest/v1/${path}`, {
    method, headers, body: body ? JSON.stringify(body) : undefined,
  });
  if (!r.ok) throw new Error(`Database ${r.status}: ${(await r.text()).slice(0, 300)}`);
  const t = await r.text();
  return t ? JSON.parse(t) : null;
}

export const insert = (table, row) => call(table, { method: "POST", body: row, prefer: "return=minimal" });
export const upsert = (table, row, key) =>
  call(`${table}?on_conflict=${key}`, { method: "POST", body: row, prefer: "resolution=merge-duplicates,return=minimal" });
export const update = (table, match, patch) =>
  call(`${table}?${Object.entries(match).map(([k, v]) => `${k}=eq.${encodeURIComponent(v)}`).join("&")}`, { method: "PATCH", body: patch, prefer: "return=minimal" });

// Never let a database hiccup break the user's flow.
export async function safe(p) { try { return await p; } catch (e) { console.error(e); return null; } }

export const select = (table, query) => call(`${table}?${query}`);

// Who owns a case? null if the case doesn't exist yet.
export async function caseOwner(caseId) {
  const rows = await select("applications", `case_id=eq.${encodeURIComponent(caseId)}&select=user_id`);
  return rows && rows[0] ? rows[0].user_id : null;
}
// True if the case is new or belongs to this user.
export async function mayUseCase(user, caseId) {
  if (!dbOn()) return true;
  const owner = await caseOwner(caseId);
  return owner === null || owner === user.id;
}

export const remove = (table, match) =>
  call(`${table}?${Object.entries(match).map(([k, v]) => `${k}=eq.${encodeURIComponent(v)}`).join("&")}`, { method: "DELETE", prefer: "return=minimal" });

// Private file storage (bucket "documents"): list and delete everything under a folder.
async function storage(path, body, method = "POST") {
  const key = env("SUPABASE_SECRET_KEY");
  const headers = { apikey: key, "content-type": "application/json" };
  if (key.startsWith("eyJ")) headers.Authorization = `Bearer ${key}`;
  const r = await fetch(`${env("SUPABASE_URL").replace(/\/$/, "")}/storage/v1/${path}`, { method, headers, body: JSON.stringify(body) });
  if (r.status === 404) return null; // bucket or folder not there: nothing to delete
  if (!r.ok) throw new Error(`Storage ${r.status}: ${(await r.text()).slice(0, 300)}`);
  const t = await r.text();
  return t ? JSON.parse(t) : null;
}
export async function removeFolder(bucket, folder) {
  if (!dbOn()) return 0;
  const items = (await storage(`object/list/${bucket}`, { prefix: folder, limit: 1000, offset: 0 })) || [];
  const paths = items.filter((o) => o && o.name && o.id !== null).map((o) => `${folder}/${o.name}`);
  if (paths.length) await storage(`object/${bucket}`, { prefixes: paths }, "DELETE");
  return paths.length;
}
