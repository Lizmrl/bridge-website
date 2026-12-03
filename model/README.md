# Pricing model (internal)

This folder is not served on the website; `netlify.toml` blocks it. Customers only see their price, which comes from `/api/quote`.

| File | What it is |
|---|---|
| `train_fee_model.py` | Generates calibrated synthetic data, fits the models, validates them and writes the outputs |
| `synthetic_cases.csv` | 5,000 synthetic moving cases in Frankfurt and Munich |
| `fee_model.json` | Coefficients, standard errors, test metrics, risk parameters, sources |
| `MODEL_REPORT.md` | Validation report and method, for the team and the professor |
| `../netlify/lib/fee-model.mjs` | The model as loaded by the server |
| `../netlify/lib/pricing.mjs` | Turns the model into a price for one case |

**Method**
1. **Refund time:** log-normal regression.
2. **Deductions:** a hurdle model. A logistic regression gives the chance of any deduction, and a log-normal regression gives its size.
3. **Expected loss:** PD × LGD × EAD, with the expected deduction from the refund computed in closed form.
4. **Price:** the credit scorecard (`netlify/lib/credit.mjs`) puts the tenant in a credit band A–E. The tenant pays a €25 flat fee, a credit fee by band (never below the expected loss plus a margin) and interest at the standard consumer rate adjusted by band. All Bridge fees stay below one year of a deposit-guarantee insurance premium. The partner bank passes 20% of the interest to Bridge as broker commission. Fees, rates and the commission are in `TERMS` in `netlify/lib/pricing.mjs`.

**Retrain after changing assumptions or adding real data**

```
python3 model/train_fee_model.py
```

Then commit and publish.
