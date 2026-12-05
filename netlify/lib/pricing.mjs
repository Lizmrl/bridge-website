// Pricing for one case. Server-side only; the browser only shows the result.
// Price = flat fee + credit fee by band + interest by band for the months until the old deposit is back.
// The partner bank holds the loan and prices the credit risk through its interest rate.
// Bridge is the broker: its two fees pay for the work on each file and are due with the repayment, after payout (§ 655c BGB).
import { creditScore, pdFromPoints } from "./credit.mjs";

export const TERMS = {
  version: "terms-2026-12-05c",
  // Deutsche Bundesbank, effective rate on new consumer loans to households in Germany, September 2026 (8.91%).
  // Placeholder until the partner bank sets its own rate.
  base_rate: 0.0891,
  flat_fee: 25,
  // refund time, simple linear regression on years in the old flat: months = a + b * years
  // (longer tenancies need more checks). 3 years -> 4 months; to be re-estimated on pilot refunds
  refund_a: 3.4, refund_b: 0.2, default_years: 3,
  max_months: 12,                // part can be held back until the utility bill (§ 556(3) BGB)
  fee_cap_share: 0.045,          // Bridge's fees stay below one year of a deposit-guarantee premium (~4.5%)
  // credit fee by band: more manual work per file in the riskier bands (income checks, damage records, documents)
  // for the bank's view only: expected deduction = 27% chance x 10% of the deposit; loss given default 60%
  p_deduction: 0.27, deduction_size: 0.10, loss_given_default: 0.6,
  bands: {                       // interest adjustment, credit fee (share of the guarantee), typical points
    A: { label: "very good", rate_adj: -0.020, fee_share: 0.0025, points: 1 },
    B: { label: "good",      rate_adj: -0.010, fee_share: 0.0035, points: 3 },
    C: { label: "fair",      rate_adj:  0.000, fee_share: 0.0060, points: 5 },
    D: { label: "weak",      rate_adj:  0.015, fee_share: 0.0085, points: 7 },
    E: { label: "poor",      rate_adj:  0.030, fee_share: 0.0150, points: 9 },
  },
};

// profile: credit answers (see credit.mjs). band: fixed band (used for the price range before any credit answers).
export function quote({ oldDeposit, newDeposit, years, profile, band, damageEur }) {
  const ov = Math.max(0, Number(oldDeposit) || 0), nv = Math.max(0, Number(newDeposit) || 0);
  const g = Math.min(Math.floor(ov), nv);                     // the whole old deposit, never more than the new one
  const y = Number.isFinite(parseFloat(years)) ? Math.min(Math.max(parseFloat(years), 0), 40) : TERMS.default_years;
  const months = +Math.min(Math.max(TERMS.refund_a + TERMS.refund_b * y, 1), 12).toFixed(2);

  const credit = profile ? creditScore(profile) : null;
  const b = band || (credit ? credit.band : "C");
  const t = TERMS.bands[b];
  const pd = credit ? credit.pd : pdFromPoints(t.points);

  // bank's expected loss = PD x LGD x expected shortfall (what the tenant may owe after the refund); not part of Bridge's fee
  const shortfall = TERMS.p_deduction * TERMS.deduction_size * ov + Math.max((Number(damageEur) || 0) - (ov - g), 0);
  const el = pd * TERMS.loss_given_default * shortfall;

  const rate = +(TERMS.base_rate + t.rate_adj).toFixed(4);
  const interest = (g * rate * months) / 12;
  const flat = g > 0 ? TERMS.flat_fee : 0;
  let creditFee = g > 0 ? Math.round(t.fee_share * g) : 0;
  creditFee = Math.max(Math.min(creditFee, Math.round(TERMS.fee_cap_share * g) - flat), 0);
  const fee = flat + creditFee;
  const aprc = g > 0 ? Math.pow(1 + (interest + fee) / g, 12 / months) - 1 : 0;

  return {
    guarantee: g, topup: Math.max(nv - g, 0), months,
    band: b, band_label: t.label, rate, interest: +interest.toFixed(2),
    flat_fee: flat, credit_fee: creditFee, fee, total: +(interest + fee).toFixed(2), aprc: +aprc.toFixed(4),
    // internal, stored with the case but not shown to customers
    _risk: { pd_tenant: +pd.toFixed(4), expected_deduction_share: +(TERMS.p_deduction * TERMS.deduction_size).toFixed(4), expected_shortfall_eur: +shortfall.toFixed(2),
             expected_loss_eur: +el.toFixed(2),
             bridge_revenue_eur: fee, terms: TERMS.version,
             ...(credit ? { credit_points: credit.points, credit_parts: credit.parts, scorecard: credit.version } : {}) },
  };
}

// Before any credit information: the best (band A) and worst (band E) terms for this case
export function priceRange(args) {
  const lo = quote({ ...args, profile: null, band: "A" }), hi = quote({ ...args, profile: null, band: "E" });
  const pair = (k) => ({ low: lo[k], high: hi[k] });
  return { rate: pair("rate"), credit_fee: pair("credit_fee"), fee: pair("fee"), interest: pair("interest"), total: pair("total") };
}
