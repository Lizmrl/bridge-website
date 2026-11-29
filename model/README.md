# Pricing model (internal)

This folder is not served on the website; `netlify.toml` blocks it. Customers only see their price, which comes from `/api/quote`.

| File | What it is |
|---|---|
| `train_fee_model.py` | Generates calibrated synthetic data, fits the models, validates them and writes the outputs |
| `synthetic_cases.csv` | 5,000 synthetic moving cases in Frankfurt and Munich |
| `fee_model.json` | Coefficients, standard errors, test metrics, pricing parameters, sources |
| `MODEL_REPORT.md` | Validation report and method, for the team and the professor |
| `../netlify/lib/fee-model.mjs` | The model as loaded by the server |
| `../netlify/lib/pricing.mjs` | Turns the model into a price for one case |

**Method**
1. **Refund time:** log-normal regression.
2. **Deductions:** a hurdle model. A logistic regression gives the chance of any deduction, and a log-normal regression gives its size.
3. **Expected loss:** PD × LGD × EAD, with the shortfall above Bridge's buffer computed in closed form.
4. **Price:** handling + servicing per predicted month + expected loss with a margin. It is never more than one year of a deposit-guarantee insurance premium.

**Retrain after changing assumptions or adding real data**

```
python3 model/train_fee_model.py
```

Then commit and publish.
