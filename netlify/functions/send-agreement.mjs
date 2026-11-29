// POST /api/send-agreement
// Emails a landlord a link to sign their part of the Bridge agreement and records it as "sent".
// Body: { case, role: "old"|"new", to, landlord, tenant, amount, cash, new_address, old_deposit }
import { getStore } from "@netlify/blobs";
import { json, env, token, validCase, validRole, esc, eur } from "../lib/shared.mjs";
import { update, safe, mayUseCase } from "../lib/db.mjs";
import { requireUser } from "../lib/auth.mjs";

const emailOk = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(e || ""));

async function sendMail({ to, subject, html, text }) {
  const from = env("MAIL_FROM", "Bridge <onboarding@resend.dev>");
  if (env("RESEND_API_KEY")) {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${env("RESEND_API_KEY")}`, "content-type": "application/json" },
      body: JSON.stringify({ from, to: [to], subject, html, text, reply_to: env("MAIL_REPLY_TO") || undefined }),
    });
    if (!r.ok) throw new Error(`Resend ${r.status}: ${(await r.text()).slice(0, 300)}`);
    return "resend";
  }
  if (env("SMTP_USER") && env("SMTP_PASS")) {
    const { default: nodemailer } = await import("nodemailer");
    const t = nodemailer.createTransport({
      host: env("SMTP_HOST", "smtp.gmail.com"), port: Number(env("SMTP_PORT", "465")), secure: true,
      auth: { user: env("SMTP_USER"), pass: env("SMTP_PASS") },
    });
    await t.sendMail({ from: env("MAIL_FROM", `Bridge <${env("SMTP_USER")}>`), to, subject, html, text });
    return "smtp";
  }
  throw new Error("No email provider configured (set RESEND_API_KEY or SMTP_USER/SMTP_PASS)");
}

export default async (req) => {
  if (req.method !== "POST") return json({ error: "Use POST" }, 405);
  const { user, error } = await requireUser(req);
  if (error) return error;
  let b;
  try { b = await req.json(); } catch { return json({ error: "Invalid JSON" }, 400); }
  const { case: c, role, to } = b || {};
  if (!validCase(c) || !validRole(role)) return json({ error: "Invalid case or role" }, 400);
  if (!emailOk(to)) return json({ error: "Invalid email address" }, 400);
  if (!(await mayUseCase(user, c))) return json({ error: "This case belongs to another account" }, 403);

  // Optional guard so the demo can't be used to email anyone: ALLOWED_EMAIL_DOMAINS=gmail.com,unisg.ch
  const allow = env("ALLOWED_EMAIL_DOMAINS").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
  if (allow.length && !allow.includes(to.split("@")[1].toLowerCase()))
    return json({ error: `This demo only sends to: ${allow.join(", ")}` }, 403);

  const store = getStore("agreements");
  const key = `${c}-${role}`;
  const prev = (await store.get(key, { type: "json" })) || {};
  if ((prev.sends || 0) >= 3) return json({ error: "Agreement already sent 3 times for this case" }, 429);
  if (prev.status === "signed") return json({ status: "signed" });

  const t = token(c, role);
  const site = env("SITE_URL") || env("URL") || new URL(req.url).origin;
  const link = `${site}/agree.html?c=${encodeURIComponent(c)}&r=${role}&t=${t}`;
  const tenant = String(b.tenant || "Your tenant").slice(0, 80);
  const landlord = String(b.landlord || "").slice(0, 80);
  const amount = Number(b.amount) || 0;
  const cash = !!b.cash;

  const what = role === "old"
    ? `When ${tenant} moves out, please pay their deposit refund directly to Bridge's partner bank instead of to ${tenant}. The amount and timing stay exactly as in your lease: you still check the flat and may deduct for damage as usual.`
    : cash
      ? `${tenant} is moving into your flat${b.new_address ? ` at ${b.new_address}` : ""}. Bridge's partner bank will pay ${eur(amount)} of the deposit directly to you. Please confirm you accept this payment.`
      : `${tenant} is moving into your flat${b.new_address ? ` at ${b.new_address}` : ""}. Instead of ${eur(amount)} in cash, Bridge provides a deposit guarantee for that amount, backed by a licensed partner bank. Please confirm you accept the guarantee.`;
  const subject = role === "old"
    ? `${tenant}'s deposit refund: please confirm the payment address`
    : `${tenant}'s deposit: please confirm ${cash ? "the bank payment" : "the Bridge guarantee"}`;

  const html = `<!doctype html><html><body style="margin:0;background:#EAF2FB;font-family:Helvetica,Arial,sans-serif;color:#3D4A5C">
<table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff;border-radius:16px;overflow:hidden;border:1px solid #D9E1EA">
<tr><td style="background:#0B2545;padding:20px 28px;color:#fff;font-size:18px;font-weight:bold">bridge</td></tr>
<tr><td style="padding:28px">
<p style="margin:0 0 6px;color:#66758A;font-size:13px">Case ${esc(c)}</p>
<h1 style="margin:0 0 16px;font-size:20px;color:#122033">Hello${landlord ? " " + esc(landlord) : ""},</h1>
<p style="margin:0 0 16px;line-height:1.6">${esc(what)}</p>
<p style="margin:0 0 24px;line-height:1.6">It takes about one minute and nothing else changes for you.</p>
<a href="${link}" style="display:inline-block;background:#0B2545;color:#fff;text-decoration:none;padding:12px 22px;border-radius:999px;font-weight:bold">Review and sign</a>
<p style="margin:24px 0 0;font-size:12px;color:#66758A;line-height:1.5">Bridge is a student prototype from the HSG FinTech course 2026. This is a demonstration, not a legally binding agreement. If you did not expect this email, you can ignore it.</p>
</td></tr></table></td></tr></table></body></html>`;
  const text = `Hello${landlord ? " " + landlord : ""},\n\n${what}\n\nReview and sign: ${link}\n\nCase ${c}. Bridge is a student prototype (HSG FinTech 2026); this is a demonstration, not a binding agreement.`;

  try {
    const via = await sendMail({ to, subject, html, text });
    await store.setJSON(key, {
      ...prev, status: "sent", role, case: c, to, landlord, tenant, amount, cash,
      new_address: String(b.new_address || "").slice(0, 120), old_deposit: Number(b.old_deposit) || null,
      sends: (prev.sends || 0) + 1, sentAt: new Date().toISOString(), via,
    });
    await safe(update("applications", { case_id: c }, { [`${role}_landlord_status`]: "sent" }));
    return json({ status: "sent", via });
  } catch (e) {
    console.error(e);
    return json({ error: String(e.message || e).slice(0, 200) }, 502);
  }
};

export const config = { path: "/api/send-agreement" };
