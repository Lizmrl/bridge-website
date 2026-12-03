# Bridge prototype

A student project from the HSG FinTech course 2026. Live at https://bridgeliving.netlify.app.

## What's in here

| Path | What it is |
|---|---|
| `index.html` | Home page: hero, the problem, the app, calculator, how it works, tenants and landlords, security |
| `questions.html` | FAQ with the contact form underneath |
| `team.html` | The team |
| `legal.html`, `privacy.html`, `terms.html` | Legal notice, privacy policy, terms of use. Fill in the yellow placeholders. |
| `assets/site.css`, `assets/site.js` | Shared design and page behaviour |
| `assets/app.js` | The application flow and accounts. Loaded on every page. Generated: edit `assets/src/` (markup in `ap.html`, logic in `app.logic.js`) and run `python3 assets/src/build.py` |
| `netlify/functions/` | Small server functions: `config` (login settings), `quote` (price for a case), `identity` (Stripe ID check), `save` (writes to the database and recalculates the price), `my-case` (loads the user's application) |
| `netlify/lib/` | Helpers for the functions: login check and database access |
| `supabase/schema.sql` | Database tables, access rules and permissions |
| `model/` | Internal pricing model: training script, synthetic data, validation report (not served on the site) |

## The application

Eight steps, then the case page. Anyone can start; the account is created in step 3, and everything is saved to it from then on.

| Step | What it asks | Notes |
|---|---|---|
| 1 Your move | New deposit and net cold rent, old deposit, city, move dates, years in the old flat | Shows a first price range. Checks the § 551 BGB limit (deposit ≤ 3 net cold rents) |
| 2 Eligibility | Date of birth, German residence (+ Anmeldebestätigung), how the old deposit is held, new lease signed | Stops under 18s, non-residents and deposits held as a guarantee |
| 3 Account | Email and password (or log in), mobile number with a one-time code, terms, privacy and § 34k broker information | Files uploaded in step 2 are stored once the account exists |
| 4 About you | Name, place and country of birth, nationality, address, marital status | For identification only, never scored |
| 5 Income and finances | Employment and start date, net income, warm rent, living situation, loans outstanding, liability insurance, children | Feeds the credit scorecard |
| 6 Old and new flat | Both landlords, lease end, handover, known damage (+ old lease), new landlord's IBAN, deposit receipt, new lease | |
| 7 Credit check and offer | SCHUFA report upload or consent to a check, last 3 months' statement (or bank connection) | Personal offer and SECCI sheet, printable |
| 8 Sign | Video identification, then a qualified e-signature (Swisscom) on the loan contract, assignment and withdrawal information | |
| Your case | Both landlord agreements, timeline | |

## What works and what is simulated

| Part | Status |
|---|---|
| Website, calculator, announcement bar | Real |
| Create account, log in, reset password | Real (Supabase Auth) |
| Application, saved at every *Continue* and resumable via *My case* | Real (Supabase) |
| Price for each case: flat fee, credit fee and interest by credit band | Real, calculated on the server |
| Contact form | Real: emailed to your address (`CONTACT_TO`) when email is set up, and saved in Supabase |
| Document uploads | Real: stored privately in Supabase Storage (`documents` bucket, one folder per user) |
| Bank connection | Test mode: bank picker, test login and demo transactions; no real bank is contacted |
| Signing code | Real when email is set up: a 6-digit code is emailed to the applicant's account address and checked on the server (`/api/sign-code`). Without email, it is shown on screen |
| Text-message code at sign-up, document checks, SCHUFA check, video identification, Swisscom e-signature, landlord agreements | Simulated. Codes are shown on screen. If Stripe test keys are ever added, the identification switches to Stripe Identity |

Everything runs on free plans: Netlify (300 credits a month, 15 per deploy) and Supabase (pauses after a week without activity, so open the dashboard before presenting).

## Setup

1. **Supabase:** create a project, run `supabase/schema.sql` in the SQL Editor, and turn off *Confirm email* under Authentication → Sign In / Providers → Email. Set *Site URL* to the Netlify address.
2. **Netlify:** import this repository and add three keys under *Keys and secrets*:

| Key | Value |
|---|---|
| `SUPABASE_URL` | `https://<project-id>.supabase.co` |
| `SUPABASE_PUBLISHABLE_KEY` | `sb_publishable_…` |
| `SUPABASE_SECRET_KEY` | `sb_secret_…`, marked secret |

3. **Email (optional, for real contact messages and signing codes):** create a free account at [resend.com](https://resend.com), make an API key, and add these keys in Netlify:

| Key | Value |
|---|---|
| `RESEND_API_KEY` | `re_…`, marked secret |
| `MAIL_FROM` | `Bridge <hello@your-domain.de>` once your domain is verified in Resend; until then `Bridge <onboarding@resend.dev>` |
| `CONTACT_TO` | the professional address that should receive contact messages |
| `CODE_SECRET` | optional: any long random text used to sign codes; defaults to the Supabase secret key |

Without a verified domain, Resend only delivers to the email address you signed up to Resend with. That is enough for a demo if you apply with that address and send contact messages to it. To email any applicant, verify a domain in Resend (it gives you DNS records to add at your domain provider) and change `MAIL_FROM`.

Optional, not needed: for a Stripe Identity check in test mode, add `STRIPE_PUBLISHABLE_KEY` (`pk_test_…`) and `STRIPE_SECRET_KEY` (`sk_test_…`) from the Stripe dashboard, with test mode switched on.

Every push to `main` redeploys the site.

## Where the data is

In Supabase's *Table Editor*:
- `profiles`: one row per account
- `applications`: one row per case. `last_step` shows progress; `status` becomes `submitted` once signed.
- `contact_messages`
- Uploaded files: *Storage → documents*, in folders named `<user id>/<case id>/`
- `case_overview`: one line per case, for presenting

## Changing things

- **Prices:** calculated on the server for each case by `netlify/lib/pricing.mjs`. The credit scorecard in `netlify/lib/credit.mjs` gives the tenant's probability of not repaying (from SCHUFA score, rent burden, debt, employment and a few more answers) and with it a credit band A–E. The band sets the credit fee and the interest rate. The flat fee (€25), the fee and rate for each band, the standard consumer rate (8.91%, Bundesbank) and the bank commission (20% of interest) are all in `TERMS` at the top of that file.
- **Pricing model:** refund time and deductions, see `model/MODEL_REPORT.md`. To retrain: `python3 model/train_fee_model.py`.
- **Team photos:** `assets/team/`, 640 × 800 pixels, referenced in `team.html`.
- **Announcement bar:** search for `annc` in the HTML pages. To show it again to people who closed it, change `bridgeAnnc3` in `assets/site.js`.
