// Shared helpers for the Bridge prototype functions.
import { createHmac, timingSafeEqual } from "node:crypto";

export const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });

export const env = (k, d = "") => (globalThis.Netlify?.env?.get(k) ?? process.env[k] ?? d);

// Landlord links carry a token so nobody can sign for someone else's case.
export function token(caseId, role) {
  const secret = env("LINK_SECRET");
  if (!secret) throw new Error("LINK_SECRET is not set");
  return createHmac("sha256", secret).update(`${caseId}:${role}`).digest("base64url").slice(0, 32);
}
export function tokenOk(caseId, role, t) {
  try {
    const a = Buffer.from(token(caseId, role)), b = Buffer.from(String(t || ""));
    return a.length === b.length && timingSafeEqual(a, b);
  } catch { return false; }
}

export const validCase = (c) => /^BR-[A-Z0-9]{5,8}$/.test(String(c || ""));
export const validRole = (r) => r === "old" || r === "new";
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
export const eur = (n) => "€" + Math.round(Number(n) || 0).toLocaleString("en-US");
