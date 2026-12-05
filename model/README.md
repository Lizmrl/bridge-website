# Pricing model (internal)

This folder is not served on the website; `netlify.toml` blocks it. Customers only see their price, which comes from `/api/quote`.

The pricing is a simple, rule-based model in two files:

| File | What it does |
|---|---|
| `../netlify/lib/credit.mjs` | Points scorecard: SCHUFA score, rent burden, job, high debt and known damage give 0–13 points, which set the credit band A–E |
| `../netlify/lib/pricing.mjs` | Turns the band into a price: €25 flat fee + credit fee by band + interest by band for 4 months |

## The price

- **Guarantee G** = the old deposit, at most the new deposit. Any difference is a cash top-up.
- **Interest** = G × (8.91% + band adjustment) × 4 / 12. 8.91% is the Bundesbank rate for new consumer loans (Sep 2026); 4 months is the usual refund time (3–6 months in practice).
- **Credit fee** = band share × G.
- **Flat fee** = €25. Flat fee + credit fee never exceed 4.5% of G, one year of a deposit-guarantee premium.

| Band | Points | Interest | Credit fee | Assumed default rate |
|---|---|---|---|---|
| A | 0–1 | 6.91% | 0.25% | 1% |
| B | 2–3 | 7.91% | 0.35% | 3% |
| C | 4–5 | 8.91% | 0.60% | 6% |
| D | 6–7 | 10.41% | 0.85% | 10% |
| E | 8+ | 11.91% | 1.50% | 20% |

Example, €1,500: band A €63.55, C €78.55, E €107.55 in total. Bridge earns the fees (€34 in band C) plus 20% of the interest from the bank (assumption).

## Internal risk check

For each case we also store an expected loss = assumed default rate × expected shortfall, where the shortfall is 3% of the old deposit (average deduction, assumption) plus any known damage not covered. It is not used in the price.

## Next step

All points, rates and default rates are assumptions. Once the pilot has real refunds and repayments, we will check them against what actually happened and adjust.
