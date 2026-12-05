// Pricing for one case. Server-side only; the browser only shows the result.
// Price = flat fee + credit fee by band + interest by band for the months until the old deposit is back.
import { creditScore } from "./credit.mjs";

export const TERMS = {
  version: "terms-2026-12-05",
  // Deutsche Bundesbank, effective rate on new consumer loans to households in Germany, September 2026 (8.91%).
  // Placeholder until the partner bank sets its own rate.
  base_rate: 0.0891,
  flat_fee: 25,
  refund_months: 4,              // landlords usually refund after 3 to 6 months; we assume 4
  max_months: 12,                // part can be held back until the utility bill (§ 556(3) BGB)
  fee_cap_share: 0.045,          // Bridge's fees stay below one year of a deposit-guarantee premium (~4.5%)
  bank_commission_share: 0.2,    // share of the interest the partner bank pays Bridge (assumption, to agree)
  deduction_share: 0.03,         // expected deduction from the old deposit, on average (assumption)
  bands: {                       // interest adjustment, credit fee (share of the guarantee), assumed default rate
    A: { label: "very good", rate_adj: -0.020, fee_share: 0.0025, pd: 0.01 },
    B: { label: "good",      rate_adj: -0.010, fee_share: 0.0035, pd: 0.03 },
    C: { label: "fair",      rate_adj:  0.000, fee_share: 0.0060, pd: 0.06 },
    D: { label: "weak",      rate_adj:  0.015, fee_share: 0.0085, pd: 0.10 },
    E: { label: "poor",      rate_adj:  0.030, fee_share: 0.0150, pd: 0.20 },
  },
};

// profile: credit answers (see credit.mjs). band: fixed band (used for the price range before any credit answers).
export function quote({ oldDeposit, newDeposit, profile, band, damageEur }) {
  const ov = Math.max(0, Number(oldDeposit) || 0), nv = Math.max(0, Number(newDeposit) || 0);
  const g = Math.min(Math.floor(ov), nv);                     // the whole old deposit, never more than the new one
  const months = TERMS.refund_months;

  const credit = profile ? creditScore(profile) : null;
  const b = band || (credit ? credit.band : "C");
  const t = TERMS.bands[b];

  const rate = +(TERMS.base_rate + t.rate_adj).toFixed(4);
  const interest = (g * rate * months) / 12;
  const flat = g > 0 ? TERMS.flat_fee : 0;
  let creditFee = g > 0 ? Math.round(t.fee_share * g) : 0;
  creditFee = Math.max(Math.min(creditFee, Math.round(TERMS.fee_cap_share * g) - flat), 0);
  const fee = flat + creditFee;
  const aprc = g > 0 ? Math.pow(1 + (interest + fee) / g, 12 / months) - 1 : 0;

  // internal risk view: what we expect the tenant to owe after the refund, and the expected loss on it
  const shortfall = TERMS.deduction_share * ov + Math.max((Number(damageEur) || 0) - (ov - g), 0);
  const commission = interest * TERMS.bank_commission_share;

  return {
    guarantee: g, topup: Math.max(nv - g, 0), months,
    band: b, band_label: t.label, rate, interest: +interest.toFixed(2),
    flat_fee: flat, credit_fee: creditFee, fee, total: +(interest + fee).toFixed(2), aprc: +aprc.toFixed(4),
    // internal, stored with the case but not shown to customers
    _risk: { pd_tenant: t.pd, expected_deduction_share: TERMS.deduction_share, expected_shortfall_eur: +shortfall.toFixed(2),
             expected_loss_eur: +(t.pd * shortfall).toFixed(2), bank_commission_eur: +commission.toFixed(2),
             bridge_revenue_eur: +(fee + commission).toFixed(2), terms: TERMS.version,
             ...(credit ? { credit_points: credit.points, credit_parts: credit.parts, scorecard: credit.version } : {}) },
  };
}

// Before any credit information: the best (band A) and worst (band E) terms for this case
export function priceRange(args) {
  const lo = quote({ ...args, profile: null, band: "A" }), hi = quote({ ...args, profile: null, band: "E" });
  const pair = (k) => ({ low: lo[k], high: hi[k] });
  return { rate: pair("rate"), credit_fee: pair("credit_fee"), fee: pair("fee"), interest: pair("interest"), total: pair("total") };
}
