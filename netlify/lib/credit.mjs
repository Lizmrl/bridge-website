// Credit score: a simple points scorecard that puts the tenant in a credit band A–E.
// Server-side only. More points = more risk. Points are set by the team from common
// German consumer-credit practice (SCHUFA, rent burden, job, debt) and will be checked against real repayments.
// Nationality, marital status and place of birth are collected for identification (KYC) only and never scored.

const n = (v) => { const x = parseFloat(v); return Number.isFinite(x) ? x : null; };
const yearsSince = (d) => { const t = Date.parse(d); return Number.isFinite(t) ? (Date.now() - t) / (365.25 * 864e5) : null; };

export const SCORECARD = {
  version: "scorecard-2026-12-05",
  // SCHUFA Basisscore: at least this score -> points
  schufa: [[97.5, 0], [95, 1], [90, 2], [80, 3], [0, 4]], schufa_unknown: 2,
  // warm rent / monthly net income: at most this share -> points
  rent_burden: [[0.3, 0], [0.4, 1], [0.5, 2], [Infinity, 3]], income_unknown: 2,
  employment: { civil_servant: 0, permanent: 0, retired: 0, fixed_term: 1, apprentice: 1, self_employed: 1, student: 2, not_employed: 3 },
  high_debt: 1,      // outstanding loans above half a year's net income
  known_damage: 1,   // damage in the old flat the tenant already knows about
  // total points -> band
  bands: [[1, "A"], [3, "B"], [5, "C"], [7, "D"], [Infinity, "E"]],
  // points -> probability of default, logistic curve: PD = 1 / (1 + e^-(a + b * points))
  // a and b are set so that 0 points ~ 1% and 9 points ~ 27%; to be fitted by logistic regression on pilot repayments
  pd_a: -4.6, pd_b: 0.4,
};
export const pdFromPoints = (pts) => 1 / (1 + Math.exp(-(SCORECARD.pd_a + SCORECARD.pd_b * pts)));

// profile: { schufa_score, net_income, new_rent, has_loans, loans_outstanding, employment, known_damage }
export function creditScore(p = {}) {
  const S = SCORECARD, parts = {};
  const score = n(p.schufa_score);
  parts.schufa = score == null ? S.schufa_unknown : S.schufa.find(([lim]) => score >= lim)[1];
  const inc = n(p.net_income), rent = n(p.new_rent) || 0;
  parts.rent_burden = inc && inc > 0 ? S.rent_burden.find(([lim]) => rent / inc <= lim)[1] : S.income_unknown;
  parts.employment = S.employment[p.employment] ?? 1;
  const loans = p.has_loans === "yes" || p.has_loans === true ? (n(p.loans_outstanding) || 0) : 0;
  parts.debt = inc && inc > 0 && loans > inc * 6 ? S.high_debt : 0;
  parts.damage = p.known_damage === "yes" ? S.known_damage : 0;
  const points = Object.values(parts).reduce((a, b) => a + b, 0);
  const band = S.bands.find(([max]) => points <= max)[1];
  return { points, band, pd: pdFromPoints(points), parts, version: S.version };
}
