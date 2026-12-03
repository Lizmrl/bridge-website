// POST /api/sign-code
//   { action: "send",   case_id }               -> emails a 6-digit signing code to the signed-in user's own address
//   { action: "verify", case_id, token, code }  -> checks the code
// The code never goes to the browser. The token is an HMAC over user, case, expiry and code, so nothing is stored.
import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { json, env, validCase } from "../lib/shared.mjs";
import { requireUser } from "../lib/auth.mjs";
import { dbOn, mayUseCase } from "../lib/db.mjs";
import { mailOn, sendMail, layout } from "../lib/mail.mjs";

const TTL_MS = 10 * 60 * 1000;
const secret = () => env("CODE_SECRET") || env("SUPABASE_SECRET_KEY");
const b64 = (s) => Buffer.from(s).toString("base64url");
const sign = (payload, code) => createHmac("sha256", secret()).update(`${payload}.${code}`).digest("base64url");
const mask = (e) => String(e).replace(/^(.)(.*)(@.*)$/, (_, a, b, c) => a + "*".repeat(Math.min(b.length, 6)) + c);

export default async (req) => {
  if (req.method !== "POST") return json({ error: "Use POST" }, 405);
  if (!mailOn() || !secret()) return json({ error: "mail_off" }, 503);
  const { user, error } = await requireUser(req);
  if (error) return error;
  let b; try { b = await req.json(); } catch { return json({ error: "Invalid JSON" }, 400); }
  if (!validCase(b.case_id)) return json({ error: "Invalid case" }, 400);
  if (dbOn() && !(await mayUseCase(user, b.case_id))) return json({ error: "This case belongs to another account" }, 403);

  if (b.action === "send") {
    const code = String(randomInt(100000, 1000000));
    const payload = b64(JSON.stringify({ u: user.id, c: b.case_id, e: Date.now() + TTL_MS }));
    const token = `${payload}.${sign(payload, code)}`;
    try {
      await sendMail({
        to: user.email,
        subject: `Your Bridge signing code: ${code}`,
        text: `Your code to sign your Bridge contract for case ${b.case_id} is ${code}.\nIt expires in 10 minutes. If you did not ask for it, ignore this email.`,
        html: layout("Your signing code", `<p style="margin:0 0 16px">Use this code to sign your contract for case <b>${b.case_id}</b>:</p>
<p style="font:700 32px/1 'Courier New',monospace;letter-spacing:6px;margin:0 0 16px;color:#173F80">${code}</p>
<p style="margin:0;color:#5B6B80;font-size:14px">It expires in 10 minutes. If you did not ask for it, ignore this email.</p>`),
      });
    } catch (e) { console.error(e); return json({ error: "send_failed" }, 502); }
    return json({ sent: true, to: mask(user.email), token, expires_in: TTL_MS / 1000 });
  }

  if (b.action === "verify") {
    const [payload, mac] = String(b.token || "").split(".");
    const code = String(b.code || "").trim();
    let p; try { p = JSON.parse(Buffer.from(payload || "", "base64url").toString()); } catch { return json({ error: "Invalid code" }, 400); }
    if (p.u !== user.id || p.c !== b.case_id) return json({ error: "Invalid code" }, 400);
    if (Date.now() > p.e) return json({ error: "expired" }, 400);
    const want = Buffer.from(sign(payload, code)), got = Buffer.from(mac || "");
    if (!/^\d{6}$/.test(code) || want.length !== got.length || !timingSafeEqual(want, got)) return json({ error: "wrong_code" }, 400);
    return json({ ok: true, signed_at: new Date().toISOString() });
  }
  return json({ error: "Unknown action" }, 400);
};

export const config = { path: "/api/sign-code" };
