// Credit scorecard: probability that the tenant does not repay what they owe Bridge
// (a deduction above the buffer, or the full loan if the old landlord pays the refund to the tenant by mistake).
// Server-side only. Expert-set logistic scorecard in the style of German consumer-credit scoring:
// SCHUFA score bands, rent burden, existing debt, employment and tenure.
// Nationality, marital status and place of birth are collected for identification (KYC) only and never scored.

const sig = (x) => 1 / (1 + Math.exp(-x));
const n = (v) => { const x = parseFloat(v); return Number.isFinite(x) ? x : null; };

export const SCORECARD = {
  version: "scorecard-2026-11-29",
  intercept: -3.6, // ~2.7% before any adjustment
  // SCHUFA Basisscore bands (published SCHUFA risk classes)
  schufa: [[97.5, 0], [95, 0.3], [90, 0.6], [80, 1.0], [50, 1.5], [0, 2.0]],
  schufa_unknown: 0.3,
  // warm rent / monthly net income
  rent_burden: [[0.3, 0], [0.4, 0.2], [0.5, 0.45], [Infinity, 0.75]],
  income_unknown: 0.5,
  // outstanding loans / yearly net income
  debt_ratio: [[0, 0], [0.25, 0.15], [0.5, 0.3], [Infinity, 0.55]],
  employment: { civil_servant: -0.4, permanent: -0.2, retired: -0.1, fixed_term: 0.2, apprentice: 0.25,
                self_employed: 0.3, student: 0.35, not_employed: 0.75 },
  short_tenure: 0.2,          // in the current job for less than a year
  per_child: 0.05, max_children: 3,
  no_liability_insurance: 0.15,
  known_damage: 0.25,
  under_25: 0.2,
};

const band = (bands, x) => { for (const [lim, w] of bands) if (x <= lim) return w; return bands[bands.length - 1][1]; };
const yearsSince = (d, now = new Date()) => { const t = Date.parse(d); return Number.isFinite(t) ? (now - t) / (365.25 * 864e5) : null; };

// profile: { schufa_score, net_income, new_rent, loans_outstanding, employment, employment_start,
//            minor_children, liability_insurance, known_damage, birth_date }
export function creditPD(p = {}) {
  const S = SCORECARD, parts = {};
  const score = n(p.schufa_score);
  parts.schufa = score == null ? S.schufa_unknown : S.schufa.find(([lim]) => score >= lim)[1];
  const inc = n(p.net_income), rent = n(p.new_rent);
  parts.rent_burden = inc && inc > 0 ? band(S.rent_burden, (rent || 0) / inc) : S.income_unknown;
  const loans = p.has_loans === "yes" || p.has_loans === true ? (n(p.loans_outstanding) || 0) : 0;
  parts.debt = inc && inc > 0 ? (loans <= 0 ? 0 : band(S.debt_ratio.slice(1), loans / (inc * 12))) : (loans > 0 ? 0.3 : 0);
  parts.employment = S.employment[p.employment] ?? 0.25;
  const ten = yearsSince(p.employment_start);
  parts.tenure = ten != null && ten < 1 && !["retired", "student", "not_employed"].includes(p.employment) ? S.short_tenure : 0;
  parts.children = S.per_child * Math.min(Math.max(parseInt(p.minor_children, 10) || 0, 0), S.max_children);
  parts.insurance = p.liability_insurance === "no" ? S.no_liability_insurance : 0;
  parts.damage = p.known_damage === "yes" ? S.known_damage : 0;
  const age = yearsSince(p.birth_date);
  parts.age = age != null && age < 25 ? S.under_25 : 0;
  const logit = S.intercept + Object.values(parts).reduce((a, b) => a + b, 0);
  return { pd: sig(logit), logit, parts, version: S.version };
}

// Range shown before the applicant has given any credit information
export const PD_RANGE = { low: 0.015, high: 0.25 };
