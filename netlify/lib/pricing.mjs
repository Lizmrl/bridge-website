// Risk-based pricing for one case. Server-side only; the model never reaches the browser.
// Method and validation: model/MODEL_REPORT.md
import M from "./fee-model.mjs";
import { creditPD } from "./credit.mjs";

const P = M.pricing;

// Price terms: a flat fee, a credit fee by credit band, and interest at the standard consumer rate adjusted by band.
// base_rate: Deutsche Bundesbank, effective rate on new consumer loans to households in Germany, September 2026 (8.91%).
// Placeholder until the partner bank sets its own rate.
export const TERMS = {
  version: "terms-2026-12-02",
  base_rate: 0.0891,
  flat_fee: 25,
  fee_cap_share: 0.045,          // all Bridge fees together stay below what deposit insurers charge per year
  bank_commission_share: 0.2,    // share of the interest the partner bank pays Bridge as broker commission (assumption, to agree)
  bands: [                       // up to this default probability: band, interest adjustment, credit fee as a share of the guarantee
    { band: "A", label: "very good", max_pd: 0.02, rate_adj: -0.020, fee_share: 0.0025 },
    { band: "B", label: "good",      max_pd: 0.04, rate_adj: -0.010, fee_share: 0.0035 },
    { band: "C", label: "fair",      max_pd: 0.08, rate_adj:  0.000, fee_share: 0.0060 },
    { band: "D", label: "weak",      max_pd: 0.15, rate_adj:  0.015, fee_share: 0.0090 },
    { band: "E", label: "poor",      max_pd: 1.00, rate_adj:  0.030, fee_share: 0.0150 },
  ],
};
export const bandFor = (pd) => TERMS.bands.find((b) => pd <= b.max_pd) || TERMS.bands[TERMS.bands.length - 1];
const sig = (x) => 1 / (1 + Math.exp(-x));
const npdf = (z) => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
function ncdf(z) { // Abramowitz-Stegun
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = npdf(z) * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return z > 0 ? 1 - d : d;
}
const lin = (coef, x) => M.features.reduce((s, f, i) => s + coef[f] * x[i], 0);

// Risk that the old landlord pays the refund to the tenant despite the assignment: the tenant then owes the whole loan.
const P_REDIRECT = 0.02;

// profile: credit answers (see credit.mjs). pd: fixed default probability (used for the price range).
export function quote({ oldDeposit, newDeposit, city, years, late, profile, pd, damageEur }) {
  const ov = Math.max(0, Number(oldDeposit) || 0), nv = Math.max(0, Number(newDeposit) || 0);
  const g = Math.min(Math.floor(ov * P.buffer), nv);          // the whole old deposit, never more than the new one
  const yrs = Math.min(Math.max(Number(years), 0), 40);
  const x = [1, g / 1000, Number.isFinite(yrs) ? yrs : 3, Math.min(Math.max(Number(late) || 0, 0), 12), city === "Munich" ? 1 : 0];

  // 1) refund time: log-normal mean with Duan smearing
  const months = Math.min(Math.max(Math.exp(lin(M.refund_time.coef, x)) * M.refund_time.smearing, 1), 12);

  // 2) deductions: hurdle model
  const pAny = sig(lin(M.deduction_any.coef, x));
  const mu = lin(M.deduction_size.coef, x), sd = M.deduction_size.resid_sd_log;
  const b = ov > 0 ? Math.max(1 - g / ov, 1e-6) : 1;                // uncovered share of the old deposit (0 when Bridge covers all of it)
  const d2 = (mu - Math.log(b)) / sd, d1 = d2 + sd;
  const excessShare = Math.exp(mu + sd * sd / 2) * ncdf(d1) - b * ncdf(d2); // E[max(0, share - uncovered share) | deduction]: any deduction the tenant must repay
  const known = Math.max(Number(damageEur) || 0, 0);                  // damage the tenant already knows about
  const ead = pAny * Math.max(excessShare, 0) * ov                    // expected shortfall the tenant owes
            + Math.max(known - (ov - g), 0) + P_REDIRECT * g;
  const expectedShare = pAny * Math.exp(mu + sd * sd / 2);

  // 3) expected loss = PD x LGD x EAD
  const credit = profile ? creditPD(profile) : null;
  const pdTenant = pd != null ? pd : credit ? credit.pd : sig(P.tenant_pd_intercept + P.tenant_pd_late * x[3]);
  const elTenant = pdTenant * P.tenant_lgd * ead;
  const elLandlord = P.landlord_pd * P.landlord_lgd * g;

  // 4) price: flat fee + credit fee by band (never below the expected loss plus margin), interest by band
  const bd = bandFor(pdTenant);
  const rate = +(TERMS.base_rate + bd.rate_adj).toFixed(4);
  const interest = (g * rate * months) / 12;
  const elPriced = (elTenant + elLandlord) * (1 + P.margin);
  let creditFee = g > 0 ? Math.round(Math.max(bd.fee_share * g, elPriced)) : 0;
  const flat = g > 0 ? TERMS.flat_fee : 0;
  creditFee = Math.max(Math.min(creditFee, Math.round(TERMS.fee_cap_share * g) - flat), 0);
  const fee = flat + creditFee;
  const aprc = g > 0 && months > 0 ? Math.pow(1 + (interest + fee) / g, 12 / months) - 1 : 0;

  return {
    guarantee: g, topup: Math.max(nv - g, 0), months: +months.toFixed(2),
    band: bd.band, band_label: bd.label, rate, interest: +interest.toFixed(2),
    flat_fee: flat, credit_fee: creditFee, fee, total: +(interest + fee).toFixed(2), aprc: +aprc.toFixed(4),
    // internal, stored with the case but not shown to customers
    _risk: { p_deduction: +pAny.toFixed(4), expected_deduction_share: +expectedShare.toFixed(4),
             expected_shortfall_eur: +ead.toFixed(2), pd_tenant: +pdTenant.toFixed(4),
             expected_loss_eur: +(elTenant + elLandlord).toFixed(2), model_version: M.version, terms: TERMS.version,
             bank_commission_eur: +(interest * TERMS.bank_commission_share).toFixed(2),
             bridge_revenue_eur: +(fee + interest * TERMS.bank_commission_share).toFixed(2),
             ...(credit ? { credit_logit: +credit.logit.toFixed(3), credit_parts: credit.parts, scorecard: credit.version } : {}) },
  };
}

// Before any credit information: the best (band A) and worst (band E) terms for this case
export function priceRange(args) {
  const lo = quote({ ...args, profile: null, pd: 0.01 }), hi = quote({ ...args, profile: null, pd: 0.30 });
  const pair = (k) => ({ low: lo[k], high: hi[k] });
  return { rate: pair("rate"), credit_fee: pair("credit_fee"), fee: pair("fee"), interest: pair("interest"), total: pair("total") };
}
