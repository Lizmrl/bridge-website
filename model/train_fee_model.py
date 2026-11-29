"""
Bridge fee model: synthetic data + two linear regressions.

Run:  python3 model/train_fee_model.py
Writes:
  model/synthetic_cases.csv   the training data (illustrative, not real cases)
  model/fee_model.json        coefficients, R², standard errors
  assets/fee-model.js         the same coefficients for the website

What it does
------------
1. Generates N synthetic moving cases in six German cities. Rents, tenancy
   lengths and late payments follow simple, stated assumptions (see ASSUMPTIONS).
2. Fits two ordinary-least-squares regressions:
     refund_months   ~ guarantee + tenancy_years + late_payments + city
     deduction_share ~ guarantee + tenancy_years + late_payments + city
   refund_months   = months until the old landlord pays the deposit back
   deduction_share = share of the old deposit the old landlord keeps
3. The website turns the two predictions into a price for each case:
     bank interest  = guarantee x APR x predicted months / 12
     service charge = PER_MONTH x predicted months          (Bridge follows the case until the refund)
     risk charge    = expected deduction above Bridge's buffer x LOSS_SHARE
                      (expected value of max(0, D - buffer) with D ~ Normal(prediction, residual sd))
     Bridge fee     = HANDLING + service charge + risk charge   (rounded, between FEE_MIN and FEE_MAX)

Replace generate() with real data (same columns) and re-run to get real coefficients.
"""
import csv, json, math, os
import numpy as np

SEED = 42
N = 3000
CITIES = ["Frankfurt", "Berlin", "Hamburg", "Munich", "Cologne", "Stuttgart"]   # Frankfurt = baseline
ASSUMPTIONS = {
    "city_share":        {"Berlin": .28, "Hamburg": .16, "Munich": .17, "Cologne": .13, "Frankfurt": .13, "Stuttgart": .13},
    "median_cold_rent":  {"Berlin": 850, "Hamburg": 900, "Munich": 1150, "Cologne": 850, "Frankfurt": 1000, "Stuttgart": 950},
    "deposit_rule":      "deposit = 3 x cold rent (legal maximum in Germany), rounded to EUR 50",
    "buffer":            0.93,
    # true effects used to simulate the data (the regression should recover them)
    "refund_months":     {"intercept": 2.4, "per_tenancy_year": 0.12, "per_late_payment": 0.25, "per_1000_eur": 0.10,
                          "city": {"Frankfurt": 0.0, "Berlin": 0.6, "Hamburg": 0.1, "Munich": 0.3, "Cologne": 0.2, "Stuttgart": -0.1},
                          "noise_sd": 0.8, "min": 1, "max": 12},
    "deduction_share":   {"intercept": 0.02, "per_tenancy_year": 0.006, "per_late_payment": 0.015, "per_1000_eur": -0.002,
                          "city": {"Frankfurt": 0.0, "Berlin": 0.005, "Hamburg": 0.0, "Munich": 0.008, "Cologne": 0.003, "Stuttgart": -0.002},
                          "noise_sd": 0.03, "min": 0.0, "max": 0.6},
}
PRICING = {"apr": 0.069, "handling_eur": 9, "per_month_eur": 5, "loss_share": 0.5, "fee_min": 19, "fee_max": 149}


def generate(rng):
    rows = []
    cities = list(ASSUMPTIONS["city_share"])
    p = np.array([ASSUMPTIONS["city_share"][c] for c in cities])
    for i in range(N):
        city = rng.choice(cities, p=p / p.sum())
        rent = ASSUMPTIONS["median_cold_rent"][city] * math.exp(rng.normal(0, 0.25))
        deposit = max(300, round(3 * rent / 50) * 50)
        guarantee = round(deposit * ASSUMPTIONS["buffer"] / 50) * 50
        tenancy = float(np.clip(rng.gamma(2.0, 1.8), 0.25, 15))
        late = int(min(rng.poisson(0.3), 6))
        r, d = ASSUMPTIONS["refund_months"], ASSUMPTIONS["deduction_share"]
        months = (r["intercept"] + r["per_tenancy_year"] * tenancy + r["per_late_payment"] * late
                  + r["per_1000_eur"] * guarantee / 1000 + r["city"][city] + rng.normal(0, r["noise_sd"]))
        share = (d["intercept"] + d["per_tenancy_year"] * tenancy + d["per_late_payment"] * late
                 + d["per_1000_eur"] * guarantee / 1000 + d["city"][city] + rng.normal(0, d["noise_sd"]))
        rows.append({"case": i + 1, "city": city, "old_deposit": deposit, "guarantee": guarantee,
                     "tenancy_years": round(tenancy, 2), "late_payments": late,
                     "refund_months": round(float(np.clip(months, r["min"], r["max"])), 2),
                     "deduction_share": round(float(np.clip(share, d["min"], d["max"])), 4)})
    return rows


def design(rows):
    X, names = [], ["intercept", "guarantee_per_1000_eur", "tenancy_years", "late_payments"] + ["city_" + c for c in CITIES[1:]]
    for r in rows:
        X.append([1.0, r["guarantee"] / 1000, r["tenancy_years"], r["late_payments"]] + [1.0 if r["city"] == c else 0.0 for c in CITIES[1:]])
    return np.array(X), names


def ols(X, y):
    beta, *_ = np.linalg.lstsq(X, y, rcond=None)
    resid = y - X @ beta
    n, k = X.shape
    sigma2 = resid @ resid / (n - k)
    se = np.sqrt(np.diag(sigma2 * np.linalg.inv(X.T @ X)))
    r2 = 1 - (resid @ resid) / ((y - y.mean()) @ (y - y.mean()))
    return beta, se, r2, math.sqrt(sigma2)


def main():
    here = os.path.dirname(os.path.abspath(__file__))
    rng = np.random.default_rng(SEED)
    rows = generate(rng)
    with open(os.path.join(here, "synthetic_cases.csv"), "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0]))
        w.writeheader(); w.writerows(rows)

    X, names = design(rows)
    out = {"data": "synthetic, %d cases, seed %d (illustrative, not real cases)" % (N, SEED),
           "features": names, "baseline_city": CITIES[0], "cities": CITIES, "pricing": PRICING, "models": {}}
    for target in ["refund_months", "deduction_share"]:
        y = np.array([r[target] for r in rows])
        beta, se, r2, sd = ols(X, y)
        out["models"][target] = {"coef": {n: round(float(b), 6) for n, b in zip(names, beta)},
                                 "se": {n: round(float(s), 6) for n, s in zip(names, se)},
                                 "r2": round(float(r2), 3), "mean": round(float(y.mean()), 4), "resid_sd": round(sd, 5)}
        print("\n%s   R² = %.3f   mean = %.3f" % (target, r2, y.mean()))
        for n, b, s in zip(names, beta, se):
            print("  %-26s %9.4f  (se %.4f)" % (n, b, s))

    with open(os.path.join(here, "fee_model.json"), "w") as f:
        json.dump(out, f, indent=2)
    with open(os.path.join(here, "..", "assets", "fee-model.js"), "w") as f:
        f.write("/* Generated by model/train_fee_model.py. Do not edit by hand. */\nwindow.BRIDGE_FEE_MODEL=" + json.dumps(out, separators=(",", ":")) + ";\n")
    print("\nWrote model/synthetic_cases.csv, model/fee_model.json, assets/fee-model.js")


if __name__ == "__main__":
    main()
