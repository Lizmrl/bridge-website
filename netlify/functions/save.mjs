// POST /api/save  { type: "contact" | "application", data: {...} }
// Saves form fields to the database. Only known columns are accepted and each is cast to its type.
import { json, validCase } from "../lib/shared.mjs";
import { dbOn, insert, upsert, mayUseCase } from "../lib/db.mjs";
import { requireUser } from "../lib/auth.mjs";
import { quote } from "../lib/pricing.mjs";
import { mailOn, sendMail, layout, esc } from "../lib/mail.mjs";
import { env } from "../lib/shared.mjs";

const str = (n) => (v) => { const s = String(v ?? "").trim(); return s ? s.slice(0, n) : null; };
const int = (v) => { const n = parseInt(v, 10); return Number.isFinite(n) ? n : null; };
const num = (v) => { const n = parseFloat(v); return Number.isFinite(n) ? n : null; };
const date = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(String(v || "")) ? v : null);
const bool = (v) => v === true || v === "yes" || v === "on" || v === "true";

const CONTACT = { name: str(120), email: str(200), topic: str(40), message: str(3000), consent: bool };
const NEWER_COLUMNS = ["city", "tenancy_years", "predicted_refund_months", "predicted_deduction_share", "pricing", "details", "credit_pd"];
const oneOf = (...opts) => (v) => (opts.includes(v) ? v : null);
const yn = oneOf("yes", "no");
// Answers without their own column, stored together in applications.details (jsonb)
const DETAILS = {
  new_rent_cold: int, de_resident: yn, old_deposit_form: oneOf("cash", "account", "guarantee"), new_lease_signed: yn,
  phone_verified: yn, birth_city: str(80), birth_country: str(60), nationality: str(60),
  marital_status: oneOf("single", "married", "partnership", "divorced", "widowed"),
  employment: oneOf("permanent", "fixed_term", "civil_servant", "self_employed", "apprentice", "student", "retired", "not_employed"),
  employment_start: date, net_income: int, living_situation: oneOf("alone", "partner", "shared", "family"),
  new_rent: int, has_loans: yn, loans_outstanding: int, liability_insurance: yn, minor_children: int,
  old_landlord_address: str(200), lease_end: date, handover_date: date, known_damage: yn, damage_eur: int, damage_note: str(300),
  new_landlord_address: str(200), new_landlord_iban: str(40), new_landlord_account_holder: str(120),
  schufa_available: yn, schufa_cert: str(40), schufa_score: num, schufa_consent: yn,
  consent_withdrawal: yn, qes_status: str(80),
};
const APPLICATION = {
  first_name: str(80), last_name: str(80), email: str(200), phone: str(40), birth_date: date, current_address: str(200),
  old_deposit: int, new_deposit: int, move_out: date, move_in: date,
  old_landlord: str(120), old_landlord_email: str(200), new_landlord: str(120), new_landlord_email: str(200), new_address: str(200),
  new_landlord_wants_cash: bool, identity_status: str(80), bank_status: str(80), documents: str(400),
  consent_terms: bool, consent_assignment: bool, signature: str(120), last_step: int,
  city: str(40), tenancy_years: num, old_landlord_status: str(20), new_landlord_status: str(20),
};

function pick(schema, data) {
  const row = {};
  for (const [k, cast] of Object.entries(schema)) if (k in data) row[k] = cast(data[k]);
  return row;
}

export default async (req) => {
  if (req.method !== "POST") return json({ error: "Use POST" }, 405);
  let b;
  try { b = await req.json(); } catch { return json({ error: "Invalid JSON" }, 400); }
  const mailContact = b && b.type === "contact" && mailOn() && env("CONTACT_TO");
  if (!dbOn() && !mailContact) return json({ error: "Database not configured" }, 503);
  const data = (b && typeof b.data === "object" && b.data) || {};
  try {
    if (b.type === "contact") {
      const row = pick(CONTACT, data);
      if (!row.name || !row.message) return json({ error: "Name and message required" }, 400);
      if (!row.email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(row.email)) return json({ error: "Valid email required" }, 400);
      if (!row.consent) return json({ error: "Consent required" }, 400);
      // Email it to the team (reply goes straight to the sender) and keep a copy in the database
      let mailed = false, stored = false;
      if (mailContact) {
        try {
          await sendMail({
            to: env("CONTACT_TO"), replyTo: row.email,
            subject: `Bridge contact: ${row.topic || "message"} from ${row.name}`,
            text: `${row.name} <${row.email}>\nTopic: ${row.topic || "-"}\n\n${row.message}`,
            html: layout(`New message from ${row.name}`, `<p style="margin:0 0 6px"><b>From:</b> ${esc(row.name)} &lt;${esc(row.email)}&gt;</p><p style="margin:0 0 14px"><b>Topic:</b> ${esc(row.topic || "-")}</p><p style="white-space:pre-wrap;margin:0">${esc(row.message)}</p><p style="color:#5B6B80;font-size:13px;margin:16px 0 0">Reply to this email to answer ${esc(row.name)} directly.</p>`),
          });
          mailed = true;
        } catch (e) { console.error(e); }
      }
      if (dbOn()) { try { await insert("contact_messages", row); stored = true; } catch (e) { console.error(e); } }
      if (!mailed && !stored) return json({ error: "Could not send" }, 502);
      return json({ saved: true, mailed });
    }
    if (b.type === "application") {
      const { user, error } = await requireUser(req);
      if (error) return error;
      if (!validCase(data.case_id)) return json({ error: "Invalid case" }, 400);
      if (!(await mayUseCase(user, data.case_id))) return json({ error: "This case belongs to another account" }, 403);
      const row = { case_id: data.case_id, user_id: user.id, ...pick(APPLICATION, data), email: user.email };
      const details = pick(DETAILS, data);
      if (Object.keys(details).length) row.details = details;
      // The price is always recalculated here, never taken from the browser.
      if (row.old_deposit && row.new_deposit) {
        // credit answers count once the finances step has been filled in
        const profile = details.net_income != null || details.schufa_score != null ? { ...details, birth_date: row.birth_date } : null;
        const q = quote({ oldDeposit: row.old_deposit, newDeposit: row.new_deposit, city: row.city, years: row.tenancy_years, late: 0,
                          profile, damageEur: details.known_damage === "yes" ? details.damage_eur : 0 });
        row.credit_pd = profile ? q._risk.pd_tenant : null;
        Object.assign(row, { guarantee: q.guarantee, cash_topup: q.topup, interest: q.interest, bridge_fee: q.fee,
          predicted_refund_months: q.months, predicted_deduction_share: q._risk.expected_deduction_share, pricing: q._risk });
      }
      if (b.submit) { row.status = "submitted"; row.submitted_at = new Date().toISOString(); }
      // Columns added later (see supabase/schema.sql) may not exist yet: save the rest instead of failing.
      const tiers = [[], ["details", "credit_pd"], NEWER_COLUMNS];
      for (let t = 0; ; t++) {
        for (const k of tiers[t]) delete row[k];
        try { await upsert("applications", row, "case_id"); break; }
        catch (e) {
          if (t === tiers.length - 1 || !/PGRST204|42703|column/i.test(String(e.message))) throw e;
          console.warn("Saving without newer columns:", e.message);
        }
      }
      return json({ saved: true, case_id: data.case_id });
    }
    return json({ error: "Unknown type" }, 400);
  } catch (e) {
    console.error(e);
    return json({ error: "Could not save" }, 502);
  }
};

export const config = { path: "/api/save" };
