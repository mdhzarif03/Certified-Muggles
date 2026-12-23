# certifiedmuggles

Fictional certificates from the Institute of Extraordinary Nonsense.

## Run it
Needs Node 20.19+ and PostgreSQL 14+.

    cp .env.example .env          # fill in all four values
    npm install
    npx prisma generate
    npm run db:migrate
    npm run dev

Register on the site, then make yourself admin: `npm run make-admin -- you@example.com`.
Scripts read variables from the environment, so load `.env` first (`set -a; . ./.env; set +a`).
`npm run db:seed` adds sample certificates (development only).
`npm test` checks the business rules. Point it at a throwaway database: it writes test rows.

## Payments
The user sends ৳20 to `BKASH_NUMBER` and submits the number and transaction ID.
In Admin > payments, match it against your bKash statement before approving. Approval publishes.
Submitting seals the wording. A rejection unseals it.
If the owner deletes a certificate while payment is pending, the record stays in the queue:
decide whether to approve it or reject it and return the money.

## Before launch
- Use HTTPS and set SITE_URL to the real domain, or share previews will point to localhost.
- Rate limits trust `x-forwarded-for`. Vercel sets it; behind your own proxy, make the proxy overwrite it.
- Test a link in Facebook's Sharing Debugger. After a fix, use "Scrape Again" there.
  WhatsApp and Messenger cache previews and may keep an old one. Certificate wording is sealed
  once paid, so a published preview does not change.
- Add privacy and terms pages.
- Schedule a cleanup of old `RateLimit` and `CertificateView` rows.
- Not built: password reset and email verification (both need an email provider).
- Web-only rule: there is no print, PDF or certificate-image code; print styles hide the page.
  Screenshots cannot be prevented.

## Database note
`0001_init` contains a CHECK constraint and two partial unique indexes that Prisma's schema
cannot express. Review any later generated migration so it does not drop them.

## Art and fonts
Crest, scenes and sounds are original, drawn and synthesised in code.
Fonts in `assets/fonts` are from Google Fonts under the SIL Open Font License.
