# Account deletion — initial backend plan (historical)
 
Read-only inventory of production project nzwzqodtaizvdvrafdul on 2026-12-10. No rows, secrets or user identifiers were retrieved or modified. Do not run ad hoc destructive queries against production.

## Current request path

Android profile settings (0.20.8.4+) → localized HTTPS account deletion page → email request to support.taflclub@gmail.com. The path is a request mechanism, not self-service deletion. Verify identity before processing; never accept a six-digit public ID, nickname or email alone as proof. Do not ask for tokens or passwords.

## Inventory and planned cleanup

| Table or system | Relevant references | Required treatment |
|---|---|---|
| auth.users, auth.identities, auth.sessions | auth UUID | Auth Admin API deletion after verified cleanup; revoke sessions and account access; confirm associated Auth records handled by provider. |
| tafl_private.players | user_id, code, name, public_id, last_seen | Remove player record and aliases. |
| tafl_private.cloud_records | user_id, value | Delete all account-owned cloud records including profile/avatar, offline saves, progress and custom configurations. |
| tafl_private.friends | a, b, sender | Delete relationships in any role. |
| tafl_private.direct_invites | sender, recipient, new_room_id | Delete or cancel affected invitations, including those referencing affected rooms. |
| tafl_private.invites | sender, recipient, source_id, new_room_id | Handle references before room cleanup. |
| tafl_private.rooms | host_id, guest_id, host_name, guest_name, moves | Close active matches; design anonymized or deleted history so no personal identity survives and the opponent is not accidentally deleted. Confirm retained data policy before implementation. |
| tafl_private.lookup_limits | user_id | Delete per-user records. |
| tafl_private.merge_tickets | source_id | Revoke pending tickets. |
| tafl_private.merged_accounts | source_id, target_id | Resolve merged guest references without reviving deleted identities; only delete target-owned associated data after verification. |
| tafl_private.push_devices | user_id, token, proof_hash, foreground_room | Revoke and delete device registration; stop future pushes. |
| tafl_private.push_events | recipient, object_id, room_id, details | Remove personal events and scrub references/payloads, including those where deleted account is a sender/opponent rather than recipient. |
| tafl_private.push_deliveries | event_id, device_id | Cascades on event/device deletion; verify in-flight worker cannot deliver stale events. |
| tafl_private.push_worker_secret, push_worker_tickets | global worker credentials | No account-specific deletion; do not read or modify. |
| Local device storage | settings, saves, session | Account-specific local sync data must be cleared safely; avoid removing unrelated local progress unless separately requested. |
| Operational logs, backups | potential identifiers | Document access, actual provider retention and expiration; disclose necessary retention exceptions. |

Foreign keys inspected: direct_invites.new_room_id and invites.source_id/new_room_id reference rooms without cascade; push_deliveries references push_devices and push_events with cascade. No FK from the listed private game tables to auth.users was found in the inventory query. Do not rely on deleting the Auth user to clean these game tables.

## Implementation sequence (future isolated test)

1. Create disposable test users, games, invites, cloud records, and push device fixtures in a safe test environment. Confirm actual auth and storage dependencies.
2. Require recent verified account ownership and idempotent deletion request. Block new cloud/game writes, account recreation and push registration during processing; check current session validity as appropriate.
3. Revoke sessions and device registrations, drain/cancel account-related pending deliveries. Apply scoped database cleanup in a transaction, including room references and merge relationships; handle opponent history under explicitly agreed retention policy.
4. Delete identity through privileged server-only Auth Admin API after cleanup succeeds. Never expose service-role credentials or a public deletion RPC accepting an arbitrary user ID. Handle partial failure/retry without widening scope.
5. Verify no personal profile, token, cloud or invitation records remain; verify an unrelated user, their saves and matches are unaffected; test repeated request and sign-in after deletion.
6. Finalize privacy policy and response process (including actual retention/deletion times and exceptions) and only then declare the workflow operational in Google Play.

No destructive migration or production test is included. The account-deletion request button and backend completion are separate milestones.

## Implementation update — December 11, 2026
Backend migration and authenticated deletion function deployed in TAFL project. The app and website use the same verified-owner endpoint. Disposable transaction fixtures passed for cleanup, opponent preservation and stale-user rejection. The website requires exact OAuth redirect allowlisting for https://taflclub.com/delete-account/, https://taflclub.com/ru/delete-account/, and https://taflclub.com/es/delete-account/. Real Google sign-in and hard-delete end-to-end device QA remain required. No real accounts were deleted in implementation testing.
