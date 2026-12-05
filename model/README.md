# Pricing model (internal)

This folder is not served on the website; `netlify.toml` blocks it. Customers only see their price, which comes from `/api/quote`.

The pricing is a simple, rule-based model in two files:

| File | What it does |
|---|---|
| `../netlify/lib/credit.mjs` | Points scorecard: SCHUFA score, rent burden, job, high debt and known damage give 0–13 points, which set the credit band A–E |
| `../netlify/lib/pricing.mjs` | Turns the band into a price: €25 flat fee + credit fee by band + interest by band for 4 months |

## The price

- **Guarantee G** = the old deposit, at most the new deposit. Any difference is a cash top-up.
- **Refund time** = 3.4 + 0.2 × years in the old flat (months, between 1 and 12): a simple linear regression, 4 months for a typical 3-year tenancy.
- **Interest** = G × (8.91% + band adjustment) × months / 12. 8.91% is the Bundesbank rate for new consumer loans (Sep 2026).
- **Credit fee** = band share × G. It pays for the work on each file, which is heavier in the riskier bands; the partner bank carries the credit risk and prices it through the interest rate.
- **Flat fee** = €25. Flat fee + credit fee never exceed 4.5% of G, one year of a deposit-guarantee premium.

## The statistics

- **Default probability:** PD = 1 / (1 + e^−(−4.6 + 0.4 × points)), a logistic curve: 0 points ≈ 1%, 5 points ≈ 7%, 9 points ≈ 27%.
- **Expected shortfall** = P(deduction) × average deduction × old deposit + known damage not covered = 27% × 10% × D + damage.
- **Expected loss** = PD × 60% (loss given default) × expected shortfall. This is the bank's view of the risk; it does not change Bridge's fee.

| Band | Points | Interest | Credit fee | PD at typical points |
|---|---|---|---|---|
| A | 0–1 | 6.91% | 0.25% | 1.5% |
| B | 2–3 | 7.91% | 0.35% | 3.2% |
| C | 4–5 | 8.91% | 0.60% | 6.9% |
| D | 6–7 | 10.41% | 0.85% | 14.2% |
| E | 8+ | 11.91% | 1.50% | 26.9% |

Example, €1,500 after 3 years: band A €63.55, C €78.55, E €107.55 in total. Bridge earns the two fees (€34 in band C); the interest goes to the partner bank.

## Next step

The coefficients (3.4 and 0.2 for refund time, −4.6 and 0.4 for PD, 27% and 10% for deductions) are set from public figures and judgement. With the pilot's real cases, refund time will be re-estimated by linear regression (OLS) and the PD curve by logistic regression on actual repayments.
