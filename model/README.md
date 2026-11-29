# Fee model

Bridge prices each case from two linear regressions trained on synthetic data.

| File | What it is |
|---|---|
| `train_fee_model.py` | Generates the data, fits the regressions and writes the coefficients |
| `synthetic_cases.csv` | 3,000 illustrative moving cases. Made up from the assumptions in the script; not real customers. |
| `fee_model.json` | Coefficients, standard errors, R² and residual spread |
| `../assets/fee-model.js` | The same numbers, loaded by the website |

**Predicted for each case**
- `refund_months`: how long the old landlord takes to pay the deposit back
- `deduction_share`: what share of the old deposit the old landlord keeps

**Inputs:** amount guaranteed, years in the old flat, late rent payments (from the bank check), and the city.

**Price**
- Bank interest = guarantee × 6.9% × predicted months ÷ 12
- Service = €5 × predicted months
- Risk charge = 50% × expected deduction above Bridge's buffer, using the predicted share and the model's residual spread
- Bridge fee = €9 + service + risk charge, kept between €19 and €149

To use real data, replace `generate()` with a loader that returns rows with the same columns, then run:

```
python3 model/train_fee_model.py
```
