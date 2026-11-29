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
| `assets/app.js` | The application flow and accounts. Loaded on every page. |
| `netlify/functions/` | Small server functions: `config` (login settings), `quote` (price for a case), `identity` (Stripe ID check), `save` (writes to the database and recalculates the price), `my-case` (loads the user's application) |
| `netlify/lib/` | Helpers for the functions: login check and database access |
| `supabase/schema.sql` | Database tables, access rules and permissions |
| `model/` | Internal pricing model: training script, synthetic data, validation report (not served on the site) |

## What works and what is simulated

| Part | Status |
|---|---|
| Website, calculator, announcement bar | Real |
| Create account, log in, reset password | Real (Supabase Auth) |
| Application, saved at every *Continue* and resumable via *My case* | Real (Supabase) |
| Contact form | Real, saved in Supabase |
| Document uploads | Real: stored privately in Supabase Storage (`documents` bucket, one folder per user) |
| Automatic document check | Simulated: after each upload it reads back the deposit, landlord and dates from the application |
| Bank connection | Test mode: bank picker, test login and demo transactions; no real bank is contacted |
| ID check | Simulated: choose a document, add photos and a selfie (or sample images), automatic checks, result. Images stay on the device. If Stripe test keys are ever added, it switches to Stripe Identity |
| Landlord agreements, e-signature | Simulated with buttons |

Everything runs on free plans: Netlify (300 credits a month, 15 per deploy) and Supabase (pauses after a week without activity, so open the dashboard before presenting).

## Setup

1. **Supabase:** create a project, run `supabase/schema.sql` in the SQL Editor, and turn off *Confirm email* under Authentication → Sign In / Providers → Email. Set *Site URL* to the Netlify address.
2. **Netlify:** import this repository and add three keys under *Keys and secrets*:

| Key | Value |
|---|---|
| `SUPABASE_URL` | `https://<project-id>.supabase.co` |
| `SUPABASE_PUBLISHABLE_KEY` | `sb_publishable_…` |
| `SUPABASE_SECRET_KEY` | `sb_secret_…`, marked secret |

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

- **Fees:** calculated on the server for each case by `netlify/lib/pricing.mjs` from the model in `model/`. See `model/MODEL_REPORT.md`. To retrain: `python3 model/train_fee_model.py`.
- **Announcement bar:** search for `annc` in the HTML pages. To show it again to people who closed it, change `bridgeAnnc3` in `assets/site.js`.
