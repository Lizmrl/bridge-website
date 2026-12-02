"""
Bridge risk-based pricing model (internal, not shown to customers).

Run:  python3 model/train_fee_model.py
Writes:
  model/synthetic_cases.csv     training data (synthetic, calibrated to the published figures below)
  model/fee_model.json          fitted coefficients, validation metrics, pricing parameters
  netlify/lib/fee-model.mjs     the same, imported by the server-side quote function
  model/MODEL_REPORT.md         validation report for the team

Approach (standard credit-risk practice)
----------------------------------------
1. Refund time    log(months) ~ OLS              (log-normal: positive, right-skewed; Duan smearing back-transform)
2. Deductions     hurdle model                   P(any deduction) ~ logistic regression
                                                 log(share | deduction) ~ OLS  (log-normal severity)
3. Expected loss  EL = PD x LGD x EAD            (Basel framework)
     - tenant shortfall: EAD = expected deduction above Bridge's buffer (closed form, log-normal)
                         PD  = tenant fails to repay it, rises with late rent payments
     - landlord never refunds: small PD x LGD x guarantee
4. Price          set in netlify/lib/pricing.mjs (TERMS): flat fee + credit fee by band + interest by band; see MODEL_REPORT.md
                  floored, and capped at one year of a deposit-guarantee insurance premium
                  (so Bridge always costs less than the usual alternative)
Bank interest is charged by the partner bank: guarantee x APR x predicted months / 12.

Validation: 80/20 train/test split; RMSE and R² for regressions, AUC and calibration for the logistic model.

Calibration sources (checked Nov 2026)
--------------------------------------
- Asking rents, existing flats, Q1 2026, 70 m² reference flat: Munich 20.01 EUR/m², Frankfurt 15.08 EUR/m²
  (ImmoScout24 WohnBarometer Q1 2026)
- Deposit: at most 3 net cold rents (§ 551 BGB)
- Refund: landlords get a "reasonable" checking period, in practice 3 to 6 months; part may be held back
  for the utility bill, which is due up to 12 months after the billing period (§ 556 (3) BGB; BGH case law)
- Deposit disputes: 5.0% of tenant-association legal advice, 16.0% of their court cases (Deutscher Mieterbund 2023)
- Deposit-guarantee insurance: about 4.5% of the deposit per year (Check24 example: EUR 22.50 a year for EUR 500)
Everything else is an assumption and is labelled as such in ASSUMPTIONS.
"""
import csv, json, math, os
import numpy as np

SEED = 7
N = 5000
CITIES = ["Frankfurt", "Munich"]          # Frankfurt = baseline

SOURCES = {
    "rent_eur_m2":      {"Munich": 20.01, "Frankfurt": 15.08},
    "rent_source":      "ImmoScout24 WohnBarometer Q1 2026, existing flats, 70 m² reference",
    "deposit_rule":     "max. 3 net cold rents, § 551 BGB",
    "refund_practice":  "3-6 months checking period; utility holdback up to 12 months after billing period (§ 556 (3) BGB)",
    "dispute_share":    "Deposit: 5.0% of DMB legal advice, 16.0% of DMB court cases (2023)",
    "insurance_rate":   0.045,
    "insurance_source": "Check24 example, EUR 22.50/year for a EUR 500 deposit (4.5%)",
}
ASSUMPTIONS = {   # used only to simulate the data; the regressions estimate them back
    "city_share": {"Munich": 0.55, "Frankfurt": 0.45},
    "flat_m2_median": 62, "flat_m2_logsd": 0.30,
    "rent_growth_per_year": 0.03,          # older tenancies started at lower rents
    "tenancy_gamma": (2.0, 1.8),           # mean ~3.6 years
    "late_payments_mean": 0.25,            # late rent payments in the last 12 months
    "refund_log": {"intercept": math.log(3.3), "tenancy": 0.035, "late": 0.09, "munich": 0.07, "per_1000": 0.015, "sd": 0.33},
    "deduction_any": {"intercept": -1.35, "tenancy": 0.09, "late": 0.45, "munich": 0.15, "per_1000": -0.03},
    "deduction_size_log": {"intercept": math.log(0.07), "tenancy": 0.04, "late": 0.12, "munich": 0.05, "per_1000": -0.02, "sd": 0.55},
}
PRICING = {
    "apr": 0.069,                 # partner bank interest, placeholder until the bank confirms
    "buffer": 0.93,               # Bridge guarantees 93% of the old deposit
    "handling_eur": 9.0,          # one-off case handling
    "servicing_eur_per_month": 4.0,   # following the case until the refund
    "tenant_pd_intercept": -3.4,  # logistic: base ~3% of tenants don't repay a shortfall (assumption)
    "tenant_pd_late": 0.55,       # each late rent payment raises that probability
    "tenant_lgd": 0.6,            # 40% recovered through collection (assumption)
    "landlord_pd": 0.004,         # old landlord never refunds: insolvency, fraud (assumption)
    "landlord_lgd": 0.5,
    "margin": 0.25,               # on expected loss
    "fee_min_eur": 19.0,
    "insurance_rate": SOURCES["insurance_rate"],   # cap: one year of deposit-guarantee insurance on the guarantee
}


def sigmoid(x): return 1 / (1 + np.exp(-x))


def generate(rng):
    A = ASSUMPTIONS
    cities = list(A["city_share"]); p = np.array(list(A["city_share"].values()))
    rows = []
    for i in range(N):
        city = rng.choice(cities, p=p / p.sum())
        munich = 1.0 if city == "Munich" else 0.0
        tenancy = float(np.clip(rng.gamma(*A["tenancy_gamma"]), 0.25, 20))
        m2 = A["flat_m2_median"] * math.exp(rng.normal(0, A["flat_m2_logsd"]))
        rent_then = SOURCES["rent_eur_m2"][city] * m2 / (1 + A["rent_growth_per_year"]) ** tenancy
        deposit = max(300, round(3 * rent_then / 50) * 50)
        guarantee = round(deposit * PRICING["buffer"] / 50) * 50
        late = int(min(rng.poisson(A["late_payments_mean"]), 6))
        k = guarantee / 1000
        r = A["refund_log"]
        months = math.exp(r["intercept"] + r["tenancy"] * tenancy + r["late"] * late + r["munich"] * munich + r["per_1000"] * k + rng.normal(0, r["sd"]))
        d = A["deduction_any"]
        any_ded = rng.random() < sigmoid(d["intercept"] + d["tenancy"] * tenancy + d["late"] * late + d["munich"] * munich + d["per_1000"] * k)
        s = A["deduction_size_log"]
        share = min(1.0, math.exp(s["intercept"] + s["tenancy"] * tenancy + s["late"] * late + s["munich"] * munich + s["per_1000"] * k + rng.normal(0, s["sd"]))) if any_ded else 0.0
        rows.append({"case": i + 1, "city": city, "flat_m2": round(m2, 1), "tenancy_years": round(tenancy, 2),
                     "old_deposit": deposit, "guarantee": guarantee, "late_payments": late,
                     "refund_months": round(min(max(months, 0.5), 18), 2), "deduction_share": round(share, 4)})
    return rows


FEATURES = ["intercept", "guarantee_per_1000_eur", "tenancy_years", "late_payments", "city_Munich"]


def X_of(rows):
    return np.array([[1.0, r["guarantee"] / 1000, r["tenancy_years"], r["late_payments"], 1.0 if r["city"] == "Munich" else 0.0] for r in rows])


def ols(X, y):
    b, *_ = np.linalg.lstsq(X, y, rcond=None)
    e = y - X @ b
    s2 = e @ e / (len(y) - X.shape[1])
    se = np.sqrt(np.diag(s2 * np.linalg.inv(X.T @ X)))
    return b, se, math.sqrt(s2), e


def logit(X, y, iters=50):
    b = np.zeros(X.shape[1])
    for _ in range(iters):                       # Newton-Raphson / IRLS
        p = sigmoid(X @ b); W = p * (1 - p)
        H = X.T @ (X * W[:, None]); g = X.T @ (y - p)
        step = np.linalg.solve(H, g); b += step
        if np.max(np.abs(step)) < 1e-9: break
    se = np.sqrt(np.diag(np.linalg.inv(X.T @ (X * (sigmoid(X @ b) * (1 - sigmoid(X @ b)))[:, None]))))
    return b, se


def auc(y, s):
    order = np.argsort(s); y = y[order]
    pos = y.sum(); neg = len(y) - pos
    ranks = np.arange(1, len(y) + 1)
    return float((ranks[y == 1].sum() - pos * (pos + 1) / 2) / (pos * neg))


def r2(y, yhat): return float(1 - ((y - yhat) ** 2).sum() / ((y - y.mean()) ** 2).sum())


def main():
    here = os.path.dirname(os.path.abspath(__file__))
    rng = np.random.default_rng(SEED)
    rows = generate(rng)
    with open(os.path.join(here, "synthetic_cases.csv"), "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0])); w.writeheader(); w.writerows(rows)

    idx = rng.permutation(len(rows)); cut = int(0.8 * len(rows))
    train = [rows[i] for i in idx[:cut]]; test = [rows[i] for i in idx[cut:]]
    Xtr, Xte = X_of(train), X_of(test)

    # 1) refund time, log-normal
    ytr = np.log([r["refund_months"] for r in train]); yte = np.array([r["refund_months"] for r in test])
    b_t, se_t, sd_t, e_t = ols(Xtr, ytr)
    smear = float(np.mean(np.exp(e_t)))                        # Duan smearing factor
    pred_t = np.exp(Xte @ b_t) * smear
    m_time = {"coef": dict(zip(FEATURES, b_t.round(6).tolist())), "se": dict(zip(FEATURES, se_t.round(6).tolist())),
              "resid_sd_log": round(sd_t, 5), "smearing": round(smear, 5),
              "test_rmse_months": round(float(np.sqrt(np.mean((yte - pred_t) ** 2))), 3),
              "test_r2_log": round(r2(np.log(yte), Xte @ b_t), 3), "test_mean_actual": round(float(yte.mean()), 3), "test_mean_pred": round(float(pred_t.mean()), 3)}

    # 2a) any deduction, logistic
    ytr_a = np.array([1.0 if r["deduction_share"] > 0 else 0.0 for r in train]); yte_a = np.array([1.0 if r["deduction_share"] > 0 else 0.0 for r in test])
    b_a, se_a = logit(Xtr, ytr_a)
    p_te = sigmoid(Xte @ b_a)
    m_any = {"coef": dict(zip(FEATURES, b_a.round(6).tolist())), "se": dict(zip(FEATURES, se_a.round(6).tolist())),
             "test_auc": round(auc(yte_a, p_te), 3), "test_rate_actual": round(float(yte_a.mean()), 3), "test_rate_pred": round(float(p_te.mean()), 3)}

    # 2b) size of deduction given one, log-normal
    tr_pos = [r for r in train if r["deduction_share"] > 0]; te_pos = [r for r in test if r["deduction_share"] > 0]
    b_s, se_s, sd_s, _ = ols(X_of(tr_pos), np.log([r["deduction_share"] for r in tr_pos]))
    Xp = X_of(te_pos); ys = np.log([r["deduction_share"] for r in te_pos])
    m_size = {"coef": dict(zip(FEATURES, b_s.round(6).tolist())), "se": dict(zip(FEATURES, se_s.round(6).tolist())),
              "resid_sd_log": round(sd_s, 5), "test_r2_log": round(r2(ys, Xp @ b_s), 3),
              "test_mean_share_actual": round(float(np.exp(ys).mean()), 4),
              "test_mean_share_pred": round(float(np.exp(Xp @ b_s + sd_s ** 2 / 2).mean()), 4)}

    model = {"version": "2026-11-29", "data": "synthetic, %d cases (80/20 train/test), seed %d" % (N, SEED),
             "features": FEATURES, "baseline_city": "Frankfurt", "cities": CITIES,
             "refund_time": m_time, "deduction_any": m_any, "deduction_size": m_size,
             "pricing": PRICING, "sources": SOURCES, "assumptions": ASSUMPTIONS}
    with open(os.path.join(here, "fee_model.json"), "w") as f: json.dump(model, f, indent=2)
    with open(os.path.join(here, "..", "netlify", "lib", "fee-model.mjs"), "w") as f:
        f.write("// Generated by model/train_fee_model.py. Do not edit by hand. Server-side only.\nexport default " + json.dumps(model, indent=1) + ";\n")
    report(here, model, rows)
    print(json.dumps({k: {kk: vv for kk, vv in v.items() if kk.startswith("test")} for k, v in model.items() if k in ("refund_time", "deduction_any", "deduction_size")}, indent=1))


def report(here, m, rows):
    t, a, s, P = m["refund_time"], m["deduction_any"], m["deduction_size"], m["pricing"]
    def tbl(mod, unit):
        return "\n".join("| %s | %.4f | %.4f |" % (k, mod["coef"][k], mod["se"][k]) for k in FEATURES)
    lines = [
        "# Bridge pricing model: validation report", "",
        "Internal document. Generated by `train_fee_model.py` on %s from %s." % (m["version"], m["data"]), "",
        "## Results on the 20% test set", "",
        "| Model | Metric | Value |", "|---|---|---|",
        "| Refund time (log-normal OLS) | RMSE | %.2f months |" % t["test_rmse_months"],
        "| | R² (log scale) | %.2f |" % t["test_r2_log"],
        "| | Mean actual vs predicted | %.2f vs %.2f months |" % (t["test_mean_actual"], t["test_mean_pred"]),
        "| Any deduction (logistic) | AUC | %.2f |" % a["test_auc"],
        "| | Rate actual vs predicted | %.1f%% vs %.1f%% |" % (100 * a["test_rate_actual"], 100 * a["test_rate_pred"]),
        "| Deduction size (log-normal OLS) | R² (log scale) | %.2f |" % s["test_r2_log"],
        "| | Mean share actual vs predicted | %.1f%% vs %.1f%% |" % (100 * s["test_mean_share_actual"], 100 * s["test_mean_share_pred"]), "",
        "R² is modest by design: the simulated outcomes contain realistic case-to-case noise. The pricing uses expected values, so calibration (actual vs predicted means) matters more than R².", "",
        "## Coefficients", "",
        "### Refund time, log(months)", "| Feature | Coefficient | Std. error |", "|---|---|---|", tbl(t, ""), "",
        "### Any deduction, log-odds", "| Feature | Coefficient | Std. error |", "|---|---|---|", tbl(a, ""), "",
        "### Deduction size given a deduction, log(share)", "| Feature | Coefficient | Std. error |", "|---|---|---|", tbl(s, ""), "",
        "## Pricing", "",
        "- **Credit band** A–E from the tenant's default probability (scorecard in `netlify/lib/credit.mjs`): A up to 2%, B 4%, C 8%, D 15%, E above.",
        '- **Interest** (partner bank) = guarantee × rate × predicted months ÷ 12',
        '  - Rate = standard consumer rate 8.91% (Bundesbank, new consumer loans to households, effective rate, September 2026) adjusted by band: A −2.0, B −1.0, C 0, D +1.5, E +3.0 percentage points.',
        '- **Expected loss, tenant** = P(deduction) × E[deduction above the 7% buffer] × PD × LGD 60%',
        '  - E[excess] uses the log-normal closed form (the same maths as a call option)',
        '- **Expected loss, landlord** = 0.4% × 50% × guarantee',
        '- **Flat fee** to Bridge = €25 for every case (checks, contract, servicing).',
        '- **Credit fee** to Bridge = share of the guarantee by band (A 0.25%, B 0.35%, C 0.6%, D 0.9%, E 1.5%), never below expected loss × (1 + 25% margin).',
        '  - Flat and credit fee together never exceed one year of deposit-guarantee insurance (4.5% of the guarantee).',
        '- **Bank commission** to Bridge = 20% of the interest, paid by the partner bank as broker commission (assumption until the bank agrees; about 0.6% of the loan amount, within the 0.5–1.5% banks pay brokers on mortgages). Not charged to the tenant; stored per case as `bank_commission_eur` and `bridge_revenue_eur` in the internal pricing record.',
        '- **Bridge revenue per move** = flat fee + credit fee + bank commission.',
        '- Terms live in `TERMS` in `netlify/lib/pricing.mjs`. Across the 5,000 synthetic cases:',
        '  - German average deposit (€1,500): fees €30.80 (€25 flat + €5.80 credit), interest €40.90, commission €8.18, revenue **€38.98** per move.',
        '  - Launch cities at their own deposits (average €3,124: Frankfurt €2,678, Munich €3,492): fees €37.02 (€25 flat + €12.02 credit), interest €87.88, commission €17.58, revenue **€54.60** per move. At 20,000 customers (SOM) that is **€1.09M** a year.',
        "",
        "## Sources used for calibration", "",
        "- Rents: %s. Munich €%.2f/m², Frankfurt €%.2f/m²." % (m["sources"]["rent_source"], m["sources"]["rent_eur_m2"]["Munich"], m["sources"]["rent_eur_m2"]["Frankfurt"]),
        "- Deposit: %s." % m["sources"]["deposit_rule"],
        "- Refund timing: %s." % m["sources"]["refund_practice"],
        "- Disputes: %s." % m["sources"]["dispute_share"],
        "- Insurance benchmark: %s." % m["sources"]["insurance_source"], "",
        "Flat sizes, tenancy lengths, late-payment rates, deduction rates and the risk parameters (PD, LGD, margin) are assumptions. Replace `generate()` with real case data to estimate them.",
    ]
    with open(os.path.join(here, "MODEL_REPORT.md"), "w") as f: f.write("\n".join(lines) + "\n")


if __name__ == "__main__":
    main()
