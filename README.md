# zoegent.com

The files zoegent.com serves, deployed by Crowland. Replaces the `zoegent` Vercel project (`infrastructure/zoegent-domain/` in Orchestree).

- `public/` is the site, served as is: no install, no build step.
  - `zoegent-live.html`, `zoegent-assets/*` and `zoegent/brands/*`: the Zoegent page, copied byte for byte from the live site on 2026-12-10 (`manifest.json` lists each file's sha256).
  - `zoegent-privacy.html`, `zoegent-terms.html`, `zoegent-legal.css`, `zoegent-sms-pilot-*.html`: Zoegent's own legal pages, as live.
- `vercel.json` is the routing, in the format Crowland imports:
  - `/` is the Zoegent page; `/privacy` and `/terms` are the legal pages; `/zoegent` goes to `/`.
  - `/api/zoegent/*` is passed to `https://api.orchestree.ai`.
  - Anything else not in `public/` (sign-in return pages, other `/api/*`, `/zoegent/call`, …) is passed to `https://orchestree.ai`, exactly as the Vercel project did.
  - `www.zoegent.com` redirects to `https://zoegent.com` (308, path and query kept).
  - `/oauth/callback` sends the browser on to Composio's callback with the query (was `middleware.js`).
  - The security headers match what the Vercel site sent.

Not carried over from the Vercel project: `middleware.js` added `zoegent-host-bridge.js` to Orchestree app pages, so that email-and-password sign-in on Orchestree's own sign-in page came back to Zoegent. The Zoegent page now has its own sign-in screens, so this is only used if someone opens Orchestree's sign-in page on zoegent.com directly.

## Releasing a new Zoegent page

Build it in Orchestree (`pnpm --filter web build:zoegent`), replace `zoegent-live.html` and `zoegent-assets/` with the new output, push to `main`. Crowland deploys the push. No GitHub Actions and no Vercel.
