# TAFL Club website — landing 0.2
Static promotional pages in docs/ (EN, RU, ES, DE, FR, SV, NB, DA, PL, UK); GitHub Pages main/docs. New dark editorial layout, original CSS-rendered Brandubh challenge with two one-move escape positions, no external assets/scripts or APK/GitHub links on the homepage. Responsive, keyboard-operable form and game buttons. Play now at https://play.taflclub.com/. Android and iOS have separate waitlists. Each submission carries exactly one mobile platform. The same email can join both separately. For each audience filter tafl_waitlist.entries by its own boolean (android or ios) and exclude unsubscribed rows. Historic web interest is not mobile consent. Legal/support/account deletion pages preserved. No website tracking scripts.
Waitlist: isolated private schema, server-only RPC, public POST edge endpoint with fixed origin, body cap, consent, input validation, dedupe and bounded hourly request rate. No public SELECT, no game auth changes. Email addresses are unverified; no automated mail to subscribers or campaigns enabled. Before sending announcements implement verification and unsubscribe, review retention and stronger anti-abuse (e.g. Turnstile). Owner can remove requests using private database access. Store only allowlisted attribution category; rate bucket keyed hash, no raw IP stored in table. SQL/edge sources under server/waitlist/. Deploy independently of app. Tests: node scripts/test-landing.mjs; actual browser smoke test and hosted end-to-end submission required before launch.
Next: full web app using shared game engine and online services, separate route, not this mini challenge.

Browser test: install pinned Playwright 1.51.1, run scripts/test-landing-browser.mjs. The mocked signup test does not write production data. Screenshots are uploaded as CI artifacts.

The edge gateway verifies the legacy public anon JWT. This is public client material, not authorization to read or write the database directly; the server-only RPC is separately restricted. Origin checks are not bot authentication.

Landing 0.3: default light theme with persistent sun/moon controls, identical Android board and piece appearance, and three engine-validated challenges (escape in one, capture as black, forced escape in two). Engine snapshot is pinned to Android commit 5a924e0472c7cd814a5cfdc497a39d2894def133; re-sync intentionally with future engine changes. Dedicated account deletion page remains reachable from support/privacy and Play Console, not the promotional footer. Waitlist unchanged.

## Internal signup alerts

Apply server/waitlist/signup-alerts.sql once after schema.sql (already applied on 2026-12-18). Each new Android or iOS selection creates a private queue row. No backfill, no client access. The separate hourly ChatGPT task “Заявки Tafl Club на почту” uses the owner's connected Gmail to notify support.taflclub@gmail.com, checking sent mail by event identifier before retry. It depends on working Gmail and Supabase connections. A 40-minute claim expires on failure. Exclude unsubscribed entries. The language and source are those of the first signup. No messages to subscribers.

Check backlog without exposing addresses:

    select count(*), min(a.joined_at) from tafl_waitlist.signup_alerts a join tafl_waitlist.entries e using(email) where a.sent_at is null and e.unsubscribed_at is null;

## Landing localization

Each of the ten app languages has a static homepage, self-canonical, reciprocal hreflang links and sitemap entry. New locales use explicitly labeled English legal/support documents; EN/RU/ES retain their existing localized documents. Puzzle and signup copy are localized. The locale allowlist is shared by the edge endpoint and database; apply `server/waitlist/locale-expansion.sql` once on existing deployments before publishing the expanded pages. Deploy the updated `server/waitlist/index.ts` retaining JWT verification. No change to platform consent or alerts.

Landing 0.4: the look of the game (rice paper, honey board drawn as crossings of thin lines, ink buttons, seal red). The landscape is drawn by the last block of landing.js and hidden from assistive technology. Raise the ?v= numbers in all ten pages when an asset changes.

## Guides

Rules, variants, strategy and history in EN and RU live in scripts/guides. After editing them run `node scripts/build-guides.mjs`: it writes docs/learn, docs/rules, docs/variants, docs/strategy, docs/history, their docs/ru copies, the "How the game works" section of the ten home pages and the sitemap entries. Do not edit the generated parts by hand. Diagram moves are played through the engine during the build. Checks: `node scripts/build-guides.mjs --check` and `node scripts/test-guides.mjs`. docs/ads.txt only declares the seller; no ads are shown on the site.
