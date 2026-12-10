# zoegent.com

The files zoegent.com serves, deployed by Crowland. Replaces the `zoegent` Vercel project (`infrastructure/zoegent-domain/` in Orchestree).

- `public/` is the site, served as is: no install, no build step.
  - `zoegent-live.html`, `zoegent-assets/*` and `zoegent/brands/*`: the Zoegent page, copied byte for byte from the live site on 2026-12-10 (`manifest.json` lists each file's sha256).
  - `zoegent-privacy.html`, `zoegent-terms.html`, `zoegent-legal.css`, `zoegent-sms-pilot-*.html`: Zoegent's own legal pages, as live.
  - `zoegent-host-bridge.js`: keeps sign-in on zoegent.com returning to Zoegent (see `crowland.json`).
  - `zoegent-extension-privacy.html`: the privacy page the Zoegent for Chrome listing links to.
- `vercel.json` is the routing, in the format Crowland imports:
  - `/` is the Zoegent page; `/privacy` and `/terms` are the legal pages; `/zoegent` goes to `/`.
  - `/api/zoegent/*` is passed to `https://api.orchestree.ai`.
  - Anything else not in `public/` (sign-in return pages, other `/api/*`, `/zoegent/call`, …) is passed to `https://orchestree.ai`, exactly as the Vercel project did.
  - `www.zoegent.com` redirects to `https://zoegent.com` (308, path and query kept).
  - `/oauth/callback` sends the browser on to Composio's callback with the query exactly as received (was `middleware.js`).
  - The security headers match what the Vercel site sent.
- `crowland.json` holds the two rules `vercel.json` cannot express, which the Vercel project's `middleware.js` used to do:
  - `redirectHeaders`: the `/oauth/callback` redirect is sent with `Cache-Control: no-store` and `Referrer-Policy: no-referrer`, so the OAuth code is neither cached nor leaked in a Referer.
  - `htmlHead`: Orchestree app pages passed through from `https://orchestree.ai` get `<script src="/zoegent-host-bridge.js"></script>` at the top of `<head>`, so email-and-password sign-in on those pages comes back to Zoegent. Zoegent's own pages in `public/` are not changed.
  - Format: `docs/crowland/crowland-json.md` in Orchestree.

## Releasing a new Zoegent page

Build it in Orchestree (`pnpm --filter web build:zoegent`), replace `zoegent-live.html` and `zoegent-assets/` with the new output, push to `main`. Crowland deploys the push. No GitHub Actions and no Vercel.
