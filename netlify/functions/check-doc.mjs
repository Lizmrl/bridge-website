// POST /api/check-doc
// Sends one uploaded document or photo to Claude and returns a structured check.
// Body: { kind, media_type, data (base64), expect: { name, old_deposit, new_deposit, old_landlord, new_landlord, move_out, move_in } }
import { json, env, validCase } from "../lib/shared.mjs";
import { insert, safe, mayUseCase } from "../lib/db.mjs";
import { requireUser } from "../lib/auth.mjs";

const KINDS = {
  old_lease: "the tenant's OLD rental contract (Mietvertrag). It should name the tenant, the landlord and a rental deposit (Kaution).",
  new_lease: "the tenant's NEW rental contract (Mietvertrag). It should name the tenant, the new landlord, the deposit and a start or move-in date.",
  deposit_proof: "proof that the old deposit was paid: a bank transfer confirmation or a deposit savings account (Mietkautionskonto) statement.",
  notice: "a notice of termination of the old tenancy (Kündigung / Kündigungsbestätigung), showing when the tenancy ends.",
  photos: "a photo taken inside a rented flat before handover, used to record its condition.",
};
const TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "application/pdf"];

export default async (req) => {
  if (req.method !== "POST") return json({ error: "Use POST" }, 405);
  const { user, error } = await requireUser(req);
  if (error) return error;
  const key = env("ANTHROPIC_API_KEY");
  if (!key) return json({ error: "AI check is not configured (ANTHROPIC_API_KEY missing)" }, 503);

  let b;
  try { b = await req.json(); } catch { return json({ error: "Invalid JSON" }, 400); }
  const { kind, media_type, data, expect = {} } = b || {};
  if (!KINDS[kind]) return json({ error: "Unknown document kind" }, 400);
  if (!TYPES.includes(media_type)) return json({ error: "Use a PDF, JPG, PNG or WebP file" }, 400);
  if (typeof data !== "string" || data.length > 5_500_000) return json({ error: "File too large for the AI check (max ~4 MB)" }, 413);

  const isPhoto = kind === "photos";
  const facts = Object.entries(expect).filter(([, v]) => v).map(([k, v]) => `- ${k}: ${String(v).slice(0, 120)}`).join("\n");
  const instructions = isPhoto
    ? `You check move-out photos for a German rental deposit service. The image should be ${KINDS[kind]}
Return ONLY a JSON object, no prose:
{"is_expected_document": boolean, "document_type": string, "room": string, "condition": "good"|"minor wear"|"damage"|"unclear",
 "checks": [{"label": string, "ok": boolean, "detail": string}], "summary": string}
"checks" should note visible damage, dirt, holes, stains, or say the room looks fine. Keep each detail under 15 words. The summary is one plain sentence for the tenant.`
    : `You check documents for a German rental deposit service. The upload should be ${KINDS[kind]}
The tenant entered these details in the application:
${facts || "- (none)"}
Return ONLY a JSON object, no prose:
{"is_expected_document": boolean, "document_type": string,
 "extracted": {"tenant_name": string|null, "landlord": string|null, "deposit_eur": number|null, "date": string|null},
 "checks": [{"label": string, "ok": boolean, "detail": string}], "summary": string}
Include checks for: right type of document; tenant name matches; deposit amount matches (if visible); landlord matches (if visible); readable.
Be lenient with formatting differences (e.g. "1.500,00 €" equals 1500). Mark a check ok=false only when the document clearly contradicts the application or the information is missing where it must be.
Keep each detail under 15 words. The summary is one plain sentence for the tenant, in English.`;

  const block = media_type === "application/pdf"
    ? { type: "document", source: { type: "base64", media_type, data } }
    : { type: "image", source: { type: "base64", media_type, data } };

  let r;
  try {
    r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({
        model: env("ANTHROPIC_MODEL", "claude-sonnet-5-5"),
        max_tokens: 700,
        messages: [{ role: "user", content: [block, { type: "text", text: instructions }] }],
      }),
    });
  } catch (e) {
    return json({ error: "Could not reach the AI service" }, 502);
  }
  if (!r.ok) {
    const t = await r.text();
    console.error("Anthropic error", r.status, t.slice(0, 500));
    return json({ error: `AI service error (${r.status})` }, 502);
  }
  const out = await r.json();
  const text = (out.content || []).filter((c) => c.type === "text").map((c) => c.text).join("");
  const m = text.match(/\{[\s\S]*\}/);
  let result;
  try { result = JSON.parse(m ? m[0] : text); } catch { return json({ error: "AI answer could not be read", raw: text.slice(0, 300) }, 502); }

  const checks = Array.isArray(result.checks) ? result.checks.slice(0, 8) : [];
  const passed = !!result.is_expected_document && checks.every((c) => c.ok !== false);
  const status = !result.is_expected_document ? "wrong" : passed ? "ok" : "review";
  if (validCase(b.case) && (await safe(mayUseCase(user, b.case)))) await safe(insert("document_checks", {
    case_id: b.case, kind, status, document_type: result.document_type || null, room: result.room || null,
    condition: result.condition || null, summary: result.summary || null, checks, extracted: result.extracted || null,
  }));
  return json({
    kind,
    status,
    document_type: result.document_type || "",
    room: result.room || null,
    condition: result.condition || null,
    extracted: result.extracted || null,
    checks,
    summary: result.summary || "",
  });
};

export const config = { path: "/api/check-doc" };
