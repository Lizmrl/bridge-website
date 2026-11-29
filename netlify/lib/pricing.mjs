// Risk-based pricing for one case. Server-side only; the model never reaches the browser.
// Method and validation: model/MODEL_REPORT.md
import M from "./fee-model.mjs";
import { creditPD, PD_RANGE } from "./credit.mjs";

const P = M.pricing;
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
  const g = Math.min(Math.round((ov * P.buffer) / 50) * 50, nv);
  const yrs = Math.min(Math.max(Number(years), 0), 40);
  const x = [1, g / 1000, Number.isFinite(yrs) ? yrs : 3, Math.min(Math.max(Number(late) || 0, 0), 12), city === "Munich" ? 1 : 0];

  // 1) refund time: log-normal mean with Duan smearing
  const months = Math.min(Math.max(Math.exp(lin(M.refund_time.coef, x)) * M.refund_time.smearing, 1), 12);

  // 2) deductions: hurdle model
  const pAny = sig(lin(M.deduction_any.coef, x));
  const mu = lin(M.deduction_size.coef, x), sd = M.deduction_size.resid_sd_log;
  const b = ov > 0 ? Math.max(1 - g / ov, 1e-6) : 1;                // buffer as a share of the old deposit
  const d2 = (mu - Math.log(b)) / sd, d1 = d2 + sd;
  const excessShare = Math.exp(mu + sd * sd / 2) * ncdf(d1) - b * ncdf(d2); // E[max(0, share - buffer) | deduction]
  const known = Math.max(Number(damageEur) || 0, 0);                  // damage the tenant already knows about
  const ead = pAny * Math.max(excessShare, 0) * ov                    // expected shortfall the tenant owes
            + Math.max(known - (ov - g), 0) + P_REDIRECT * g;
  const expectedShare = pAny * Math.exp(mu + sd * sd / 2);

  // 3) expected loss = PD x LGD x EAD
  const credit = profile ? creditPD(profile) : null;
  const pdTenant = pd != null ? pd : credit ? credit.pd : sig(P.tenant_pd_intercept + P.tenant_pd_late * x[3]);
  const elTenant = pdTenant * P.tenant_lgd * ead;
  const elLandlord = P.landlord_pd * P.landlord_lgd * g;

  // 4) price
  const interest = (g * P.apr * months) / 12;
  const raw = P.handling_eur + P.servicing_eur_per_month * months + (elTenant + elLandlord) * (1 + P.margin);
  const cap = P.insurance_rate * g;
  const fee = g > 0 ? Math.round(Math.min(Math.max(raw, P.fee_min_eur), Math.max(cap, P.fee_min_eur))) : 0;

  return {
    guarantee: g, topup: Math.max(nv - g, 0), months: +months.toFixed(2),
    interest: +interest.toFixed(2), fee, total: +(interest + fee).toFixed(2),
    // internal, stored with the case but not shown to customers
    _risk: { p_deduction: +pAny.toFixed(4), expected_deduction_share: +expectedShare.toFixed(4),
             expected_shortfall_eur: +ead.toFixed(2), pd_tenant: +pdTenant.toFixed(4),
             expected_loss_eur: +(elTenant + elLandlord).toFixed(2), model_version: M.version,
             ...(credit ? { credit_logit: +credit.logit.toFixed(3), credit_parts: credit.parts, scorecard: credit.version } : {}) },
  };
}

// Before any credit information: the fee for a strong and a weak credit profile
export function feeRange(args) {
  return { low: quote({ ...args, profile: null, pd: PD_RANGE.low }).fee, high: quote({ ...args, profile: null, pd: PD_RANGE.high }).fee };
}
