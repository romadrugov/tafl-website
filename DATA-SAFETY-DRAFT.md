# Data safety — preliminary inventory, not submitted

Derived from current app notices, package dependencies, and read-only production table metadata. This is not a finished Google Play declaration. Verify actual requests and SDK settings, optional/required behavior and provider processing before submitting.

| Candidate data type | Where/why | Verification needed |
|---|---|---|
| Name, email, profile photo | Google sign-in and profile recovery; nickname/avatars | Distinguish Google account fields from public nickname, photo and avatar. |
| User identifiers | Auth UUID, public player ID, game and friend identifiers | Determine which are disclosed to other players and the correct sharing classification. |
| App activity | Online moves, results, ratings, friend/invitation state, streaks | Cloud sync and online interaction; identify what is transmitted vs device-only. |
| User-generated content | Custom board layouts, nickname and optional custom avatar | Confirm cloud upload/storage and deletion. |
| Device or other IDs | Firebase installation/device token, push registration | Notifications, delivery and per-device preferences; verify optionality and Firebase SDK behavior. |
| Diagnostics / logs | Auth and service operational logs | Review actual fields, retention, IP address handling, SDK-generated data and purposes. |

Google basic OAuth identity scopes are intended; confirm Data Access screen. Firebase Cloud Messaging and Supabase are current processors/services. No AdMob SDK appears in the current package.json; review all transitive dependencies and actual network activity before asserting that no analytics, ads or other collection occurs. HTTPS is expected for network transport; verify site and endpoints.

Do not mark deletion implemented merely because a request page exists. Do not infer that every provider is a data recipient for Google Play's sharing definition; review the policy's service-provider exceptions.

References: https://support.google.com/googleplay/android-developer/answer/10787469 ; https://support.google.com/googleplay/android-developer/answer/13327111

December 11 update: self-service deletion implemented in app and website source; verified backend cleanup with disposable transactional fixtures. Complete production OAuth and actual disposable account QA before final submission. Retained anonymized opponent history, provider logs/backups and offline device copies must be disclosed.
