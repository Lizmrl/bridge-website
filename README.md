# Bridge prototype: setup

This folder is the whole site. It contains:

- The pages, all sharing one header, footer and style:
  - `index.html`: everything about the product. Hero, the problem, the app, the calculator, how it works, tenants and landlords, security, and the waitlist.
  - `questions.html`: the FAQ, with the contact form underneath. Contact messages are saved in the database.
  - `team.html`: the team.
  - `legal.html`, `privacy.html`, `terms.html`: legal notice, privacy policy and terms of use. Fill in the highlighted placeholders before going live.
- `assets/site.css`, `assets/site.js`: shared design and page behaviour.
- `assets/app.js`: the application, accounts, AI checks and landlord emails. It's loaded on every page, so *Log in* and *My case* work everywhere.
- `agree.html`: the page landlords open from their email.
- `supabase/schema.sql`: the database tables and access rules.
- `netlify/functions/`: six small backend functions that run on Netlify.
  - `config`: gives the browser the public login settings.
  - `save`: writes the form fields to the database. Applications need a logged-in user; the waitlist doesn't.
  - `my-case`: returns the logged-in user's application, so they can pick up where they left off.
  - `check-doc`: sends each uploaded document or photo to Claude, which checks it against the application.
  - `send-agreement`: emails a landlord a personal link to sign.
  - `agreement`: stores the signature, and the tenant's screen asks it every 4 seconds whether the landlord has signed.

## What works and what it costs (checked 29 Nov 2026)

| Part | Real or simulated | Service | Free? |
|---|---|---|---|
| Website, calculator, announcement bar | Real | Netlify | Yes. The free plan has 300 credits a month; each production deploy uses 15. |
| Waitlist and contact messages | Real | Supabase (Netlify Forms only as a fallback) | Yes |
| Accounts: sign up, log in, password reset | Real | Supabase Auth | Yes, up to 50,000 monthly users |
| Database (profiles, applications, AI checks, waitlist) | Real | Supabase | Yes: 500 MB, 2 projects. Pauses after 1 week without activity. |
| Confirmation emails for new accounts | Real | Supabase + your SMTP | Built-in mailer: 2 emails an hour, only to your Supabase team. Use Gmail or Resend SMTP, or turn off email confirmation. |
| Landlord emails and signing page | Real | Resend or Gmail | Resend: 3,000 a month and 100 a day, but only to your own address unless you buy and verify a domain. Gmail: about 500 a day, to anyone. |
| AI check of documents and photos | Real | Claude API (Sonnet 5.5) | **Not free.** Pay as you go: about $0.01 per photo, about $0.02–0.06 per lease PDF. New accounts get some free credits. |
| Live status ticks (landlord signed) | Real | Netlify Functions + Blobs | Yes, uses a tiny share of the 300 credits |
| ID check (eID / video ident) | **Simulated** | | |
| Read-only bank connection | **Simulated** | | |
| Applicant's e-signature | **Simulated**: a typed name, not a qualified e-signature | | |
| Loan, partner bank, guarantee | **Simulated**: no money moves | | |
| Storing uploaded files | **Not done**: files are checked by AI and then discarded | | |

If the Netlify credits run out, all your Netlify sites pause until next month. Push changes in batches rather than one at a time.

## Accounts

*Get my offer* needs an account. Visitors create one with name, email and password, confirm their email, and log in. The application, AI checks and landlord signatures are then linked to that account:

- Every application row has a `user_id`. The backend checks the logged-in user on every request, so nobody can read or change someone else's case.
- *My case* in the header reopens the user's application where they left off, or shows the case tracker once it's signed.
- The AI check and the landlord emails also need a login, so strangers can't use up your Claude credit or send mail from your site.
- `profiles` gets one row per account automatically.

Opened as a plain file on your laptop, the site still works in preview mode: you can skip the login, AI checks are skipped, landlord signatures use the "Simulate" button, and nothing is saved. On the live site there is no way to skip the login.

## What goes into the database

| Table | Filled when |
|---|---|
| `profiles` | someone creates an account: name and email, linked to Supabase Auth |
| `waitlist` | someone joins the waitlist: email, the three answers and consent |
| `applications` | one row per case. Saved each time the applicant presses *Continue*, so even half-finished applications show up. `last_step` shows how far they got and `status` turns to `submitted` when they sign. Landlord status columns go `not_sent` → `sent` → `signed` with the landlord's name and time. |
| `document_checks` | one row per AI check: document type, ok/review/wrong, the individual checks and the extracted values |
| `case_overview` (view) | one line per case, made for showing in the presentation |

The tables are locked with row level security. Only the site's server functions, which hold the secret key, can read or write. The browser never sees the key.

## 1. Create the database and get the keys (about 15 minutes)

**Database (Supabase, free):**

1. Go to supabase.com and create a project. Pick the EU region, e.g. Frankfurt.
2. Open *SQL Editor → New query*, paste all of `supabase/schema.sql` and press *Run*.
3. Open *Project Settings → API keys*. Copy:
   - the project URL
   - the **publishable** key: `sb_publishable_…`, or the legacy `anon` key. This one is safe in the browser.
   - the **secret** key: `sb_secret_…`, or the legacy `service_role` key. This one stays on the server only.
4. Open *Authentication → URL Configuration*. Set *Site URL* to your Netlify address, e.g. `https://bridge-hsg.netlify.app`. Without this, the confirmation and password-reset links point to the wrong place.
5. Confirmation emails: Supabase's built-in mailer only sends a few emails an hour, and only to addresses in your Supabase team. For the demo, either:
   - add your teammates to the Supabase organisation, or
   - plug in the same email service as the landlord mails: *Authentication → Emails → SMTP Settings*, using Resend's or Gmail's SMTP details, or
   - turn off *Confirm email* under *Authentication → Sign In / Providers → Email*, so accounts work immediately.

**The other keys:**

| What | Where | Cost |
|---|---|---|
| Claude API key | console.anthropic.com → API keys. Add a few dollars of credit and set a monthly spend limit. | A few cents per checked document. |
| Email | **Option A, Resend** (resend.com, free). Without your own domain, Resend only delivers to the email address you signed up with, so use that address as the "landlord" in the demo. Add a domain to send to anyone. | Free for this use. |
| | **Option B, a Gmail account.** Turn on 2-step verification, then create an app password. This sends to any address. | Free. |

## 2. Deploy with the functions

Dragging the folder onto Netlify Drop publishes the pages, but the functions need a proper deploy. Pick one way.

**Option 1: GitHub (recommended).** Push this folder to a GitHub repo, then in Netlify use *Add new site → Import from Git*. Netlify reads `netlify.toml` and installs the packages itself.

**Option 2: Netlify CLI.** Run this from inside the folder:

```
npx netlify-cli login
npx netlify-cli link        # pick your existing Bridge site
npx netlify-cli deploy --prod
```

## 3. Set the environment variables

Set these in Netlify under *Site configuration → Environment variables*, then redeploy.

| Variable | Value |
|---|---|
| `SUPABASE_URL` | e.g. `https://abcd1234.supabase.co` |
| `SUPABASE_PUBLISHABLE_KEY` | the publishable / anon key |
| `SUPABASE_SECRET_KEY` | the secret / service_role key |
| `ANTHROPIC_API_KEY` | your Claude key |
| `LINK_SECRET` | any long random text. It protects the landlord links. |
| `RESEND_API_KEY` | for Resend (option A) |
| `MAIL_FROM` | for option A, keep `Bridge <onboarding@resend.dev>` until you add a domain. For option B, `Bridge <yourgmail@gmail.com>`. |
| `SMTP_USER`, `SMTP_PASS` | for Gmail (option B) instead of Resend: the Gmail address and its app password |
| `ALLOWED_EMAIL_DOMAINS` | optional, e.g. `gmail.com,student.unisg.ch`. Only these domains can receive emails, so strangers can't use your site to send mail. |
| `ANTHROPIC_MODEL` | optional. Defaults to `claude-sonnet-5-5`. |

Netlify Forms is optional. Waitlist sign-ups, contact messages and applications are saved in Supabase. On the new Netlify setup, Forms can only be switched on through its agent, which isn't needed.

## 4. Check it works

1. Open the live site and click *Check if I qualify*, then *Get my offer*. Create an account, confirm the email and log in. The application opens with your name and email filled in.
2. Use your own name and a real lease, or any PDF. A wrong document should be flagged.
3. In step 5, use your own email for the old landlord and a teammate's for the new one.
4. Open the email on your phone and sign. The tick on the laptop turns green within a few seconds.
5. In Supabase, open *Table Editor → applications*. Your case appears after the first *Continue* and fills up step by step.

If something fails, *Logs → Functions* in Netlify shows the exact error.

## The announcement bar

The text is in the `<header>` of every page. Search for `annc`; it's the same line on each page. When someone closes the bar, it stays closed in their browser. To make it show again for everyone after you change the text, change `bridgeAnnc1` to `bridgeAnnc2` in the script.

## Changing fees

All pricing is in one object at the top of `assets/app.js`:

```js
var PRICING={apr:0.069,months:4,bridgeFee:0,buffer:0.93};
```
