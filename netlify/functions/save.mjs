// POST /api/save  { type: "contact" | "application", data: {...} }
// Saves form fields to the database. Only known columns are accepted and each is cast to its type.
import { json, validCase } from "../lib/shared.mjs";
import { dbOn, insert, upsert, mayUseCase } from "../lib/db.mjs";
import { requireUser } from "../lib/auth.mjs";
import { quote } from "../lib/pricing.mjs";

const str = (n) => (v) => { const s = String(v ?? "").trim(); return s ? s.slice(0, n) : null; };
const int = (v) => { const n = parseInt(v, 10); return Number.isFinite(n) ? n : null; };
const num = (v) => { const n = parseFloat(v); return Number.isFinite(n) ? n : null; };
const date = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(String(v || "")) ? v : null);
const bool = (v) => v === true || v === "yes" || v === "on" || v === "true";

const CONTACT = { name: str(120), email: str(200), topic: str(40), message: str(3000), consent: bool };
const NEWER_COLUMNS = ["city", "tenancy_years", "predicted_refund_months", "predicted_deduction_share", "pricing"];
const APPLICATION = {
  first_name: str(80), last_name: str(80), email: str(200), phone: str(40), birth_date: date, current_address: str(200),
  old_deposit: int, new_deposit: int, move_out: date, move_in: date,
  old_landlord: str(120), old_landlord_email: str(200), new_landlord: str(120), new_landlord_email: str(200), new_address: str(200),
  new_landlord_wants_cash: bool, identity_status: str(80), bank_status: str(80), documents: str(400),
  consent_terms: bool, consent_assignment: bool, signature: str(120), last_step: int,
  city: str(40), tenancy_years: num,
};

function pick(schema, data) {
  const row = {};
  for (const [k, cast] of Object.entries(schema)) if (k in data) row[k] = cast(data[k]);
  return row;
}

export default async (req) => {
  if (req.method !== "POST") return json({ error: "Use POST" }, 405);
  if (!dbOn()) return json({ error: "Database not configured" }, 503);
  let b;
  try { b = await req.json(); } catch { return json({ error: "Invalid JSON" }, 400); }
  const data = (b && typeof b.data === "object" && b.data) || {};
  try {
    if (b.type === "contact") {
      const row = pick(CONTACT, data);
      if (!row.name || !row.message) return json({ error: "Name and message required" }, 400);
      if (!row.email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(row.email)) return json({ error: "Valid email required" }, 400);
      if (!row.consent) return json({ error: "Consent required" }, 400);
      await insert("contact_messages", row);
      return json({ saved: true });
    }
    if (b.type === "application") {
      const { user, error } = await requireUser(req);
      if (error) return error;
      if (!validCase(data.case_id)) return json({ error: "Invalid case" }, 400);
      if (!(await mayUseCase(user, data.case_id))) return json({ error: "This case belongs to another account" }, 403);
      const row = { case_id: data.case_id, user_id: user.id, ...pick(APPLICATION, data), email: user.email };
      // The price is always recalculated here, never taken from the browser.
      if (row.old_deposit && row.new_deposit) {
        const q = quote({ oldDeposit: row.old_deposit, newDeposit: row.new_deposit, city: row.city, years: row.tenancy_years, late: 0 });
        Object.assign(row, { guarantee: q.guarantee, cash_topup: q.topup, interest: q.interest, bridge_fee: q.fee,
          predicted_refund_months: q.months, predicted_deduction_share: q._risk.expected_deduction_share, pricing: q._risk });
      }
      if (b.submit) { row.status = "submitted"; row.submitted_at = new Date().toISOString(); }
      try {
        await upsert("applications", row, "case_id");
      } catch (e) {
        // Columns added later (see supabase/schema.sql) may not exist yet: save the rest instead of failing.
        if (!/PGRST204|42703|column/i.test(String(e.message))) throw e;
        console.warn("Saving without newer columns:", e.message);
        for (const k of NEWER_COLUMNS) delete row[k];
        await upsert("applications", row, "case_id");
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
