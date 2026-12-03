// Sends email through Resend (https://resend.com). Set in Netlify:
//   RESEND_API_KEY  the API key from Resend
//   MAIL_FROM       e.g. "Bridge <hello@your-domain.de>"; without a verified domain use "Bridge <onboarding@resend.dev>",
//                   which Resend only delivers to the email address of the Resend account itself
//   CONTACT_TO      where contact-form messages go (your professional address)
import { env } from "./shared.mjs";

export const mailOn = () => !!(env("RESEND_API_KEY") && env("MAIL_FROM"));

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export async function sendMail({ to, subject, text, html, replyTo }) {
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${env("RESEND_API_KEY")}`, "content-type": "application/json" },
    body: JSON.stringify({ from: env("MAIL_FROM"), to: [to], subject, text, html, ...(replyTo ? { reply_to: replyTo } : {}) }),
  });
  if (!r.ok) throw new Error(`Resend ${r.status}: ${(await r.text()).slice(0, 300)}`);
  return r.json();
}

// A small, plain email layout in Bridge colours
export function layout(title, bodyHtml) {
  return `<!doctype html><html><body style="margin:0;background:#F4F7FC;font-family:Arial,Helvetica,sans-serif;color:#0B2545">
<div style="max-width:520px;margin:0 auto;padding:32px 20px"><p style="font:700 18px/1 'Courier New',monospace;color:#173F80;margin:0 0 24px">bridge_</p>
<div style="background:#fff;border:1px solid #DCE5F2;border-radius:12px;padding:24px"><h1 style="font-size:20px;margin:0 0 12px">${esc(title)}</h1>${bodyHtml}</div>
<p style="font-size:12px;color:#5B6B80;margin:16px 0 0">Bridge is a student prototype (HSG FinTech 2026). No loan is granted and no money moves.</p></div></body></html>`;
}
export { esc };
