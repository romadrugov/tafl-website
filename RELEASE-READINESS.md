# TAFL Club — release readiness

## Google OAuth branding

Use the Google Cloud project that owns the existing Supabase Web OAuth client (the console screenshot indicates `tafl-club`; verify the client before editing). Do not alter the separate Firebase project or replace working OAuth credentials.

- App name: TAFL Club
- Support and developer email: support.taflclub@gmail.com
- Homepage: https://taflclub.com/
- Privacy: https://taflclub.com/privacy/
- Terms: https://taflclub.com/terms/
- Add authorized domain: taflclub.com; retain the existing Supabase authorized domain and callback.
- Original brand icon: docs/assets/icon.svg (convert to 120x120 PNG for consent screen upload).
- OAuth callback: https://nzwzqodtaizvdvrafdul.supabase.co/auth/v1/callback
- Existing app redirects: com.taflclub://auth-callback and com.taflclub.test://auth-callback
- Expected basic sign-in scopes: openid, email, profile. Confirm in Google Auth Platform > Data Access. Do not add unnecessary scopes.

## Owner actions still required

1. Confirm DNS check and valid HTTPS in GitHub Pages, then enable Enforce HTTPS.
2. Verify ownership of taflclub.com in Search Console using the exact TXT record Google issues. Do not invent or expose verification credentials.
3. Save Branding and follow the Google console instructions for publishing / brand review. Brand review is distinct from production status and sensitive-scope verification.
4. Test Google login with an independent Google account on a real Android device. Check Supabase auth logs if login fails; confirm guest progress transfer, re-login and cross-device sync.

## Google Play prerequisites (not yet completed)

- The public account-deletion page exists at https://taflclub.com/delete-account/ with an email request CTA. It does not automatically delete accounts. Add a discoverable in-app request option and implement/document a verified backend deletion process covering associated personal data; test it with a disposable test account. Define any necessary retention exceptions and disclose them in the privacy policy.
- Confirm actual retention, access controls, processors and Google data usage; finalize privacy policy and keep website/app copy aligned. Avoid claiming automatic deletion or a fixed response time until implemented.
- Prepare Data safety answers from the production code and service configuration: Google profile/name/email, player ID, game and puzzle progress, friends/invitations, avatar, FCM token and notification preferences. Confirm actual handling, optionality, transmission, sharing definitions and retention; these are preliminary categories, not completed declarations.
- Obtain real app screenshots, verify signed release APK/AAB, and test on real devices. Do not represent preview APK as a published Play Store release.
- Add genuine app-ads.txt after AdMob provides the actual publisher ID; do not publish a dummy record. Update privacy disclosures and Data safety before shipping ads.

References: https://developers.google.com/identity/protocols/oauth2/production-readiness/brand-verification ; https://support.google.com/googleplay/android-developer/answer/10144311 ; https://support.google.com/googleplay/android-developer/answer/13327111 .

## 2026-12-10 progress

- Android 0.20.8.4 adds localized official site and in-app account-deletion request link; CI and device QA pending.
- [Account deletion backend plan](ACCOUNT-DELETION-PLAN.md): actual schema and foreign key inventory, no production mutation.
- [Data safety draft](DATA-SAFETY-DRAFT.md) and [localized Play listing](PLAY-STORE-LISTING.md) ready for review.

## December 11 — self-service deletion
App 0.20.13 and the website implement self-service deletion. Add the three account-deletion page URLs to Supabase Auth redirect allowlist if not already present. Verify an independent Google account through both website and Android before marking store readiness complete.
