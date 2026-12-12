# zoegent.com

Crowland publishes the Zoegent workspace from this repository. The separate Zoegent deployment still redirects the two .ai domains. The shared host handles sign-in returns and other requests outside this site.

- `public/` is the site, served as is: no install, no build step.
  - `zoegent-live.html`, `zoegent-assets/*` and `zoegent/brands/*`: the Zoegent app and its assets. Keep old hashed bundles available for existing sessions. The release manifest records file sizes and SHA-256 digests.
  - `zoegent-privacy.html`, `zoegent-terms.html`, `zoegent-legal.css`, `zoegent-sms-pilot-*.html`: Zoegent's own legal pages, as live.
  - `zoegent-host-bridge.js`: keeps sign-in on zoegent.com returning to Zoegent (see `crowland.json`).
  - `zoegent-extension-privacy.html`: the privacy page the Zoegent for Chrome listing links to.
- `vercel.json` is the routing, in the format Crowland imports:
  - `/` is the Zoegent page; `/privacy` and `/terms` are the legal pages; `/zoegent` goes to `/`.
  - `/api/zoegent/*` is passed to `https://api.orchestree.ai`.
  - The Orders links and the phone pilot load the current Zoegent app under their original paths. The phone pilot keeps its existing indexing restrictions. This routing change does not activate phone service.
  - The team-call page uses `zoegent-call.html`, its own JS and CSS, and the existing sign-in bridge. The mobile voice engine is separate and still opens the shared origin.
  - Other requests, including sign-in returns and other `/api/*` paths, still pass through to `https://orchestree.ai`.
  - `www.zoegent.com` redirects to `https://zoegent.com` (308, path and query kept).
  - `/oauth/callback` sends the browser on to Composio's callback with the query exactly as received (was `middleware.js`).
  - The security headers match what the Vercel site sent.
- `crowland.json` holds the two rules `vercel.json` cannot express, which the Vercel project's `middleware.js` used to do:
  - `redirectHeaders`: the `/oauth/callback` redirect is sent with `Cache-Control: no-store` and `Referrer-Policy: no-referrer`, so the OAuth code is neither cached nor leaked in a Referer.
  - `htmlHead`: Orchestree app pages passed through from `https://orchestree.ai` get `<script src="/zoegent-host-bridge.js"></script>` at the top of `<head>`, so email-and-password sign-in on those pages comes back to Zoegent. Zoegent's own pages in `public/` are not changed.
  - Format: `docs/crowland/crowland-json.md` in Orchestree.

## Releasing a new Zoegent page

Build the web app from the reviewed Zoegent source. Add new hashed bundles to `public/zoegent-assets/`, update the entry file, and refresh the manifest from the emitted files. Preserve the call assets, legal pages, and both routing files. Confirm the previous main commit still matches production and verify the release locks in the source project before publishing.

A push to main triggers Crowland. Check the public homepage, every new script and stylesheet, both forms of the Orders and call links, the phone pilot, and both sign-in callback routes. Confirm the expected content type and file digest because a missing asset can return a successful HTML response from the shared fallback.

To undo a release, revert only its commit on top of the latest main after checking for later changes. Verify Crowland serves the previous entry file and matching assets. Preserve concurrent releases and the existing redirects.
