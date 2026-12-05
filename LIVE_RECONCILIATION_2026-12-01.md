# PERFORMANCE SPORTIVE — live reconciliation report

Date: 2026-12-01  
Supabase project: `dnauaplmyccplqxfjzur`  
GitHub repository: `ayoub895/PERFORMANCE-SPORTIVE`  
Cloudflare: intentionally left to the project owner.

## 1. Source archive integrity

- Input: `PERFORMANCE-SPORTIVE-FINAL(2).zip`
- Size: 10,746,283 bytes
- SHA-256: `de3c6c4512bec8002ead3fc7a4ce42389c9c6d4a0dbf939fd705951966621765`
- ZIP integrity: passed; 304 entries; 32 SQL migration files.
- The original archive was not overwritten. Work was performed in a separate extraction.
- The owner confirms that a separate backup was extracted. Its contents and restorability were not independently validated in this runtime.

## 2. Live Supabase baseline — read-only checks

The project was `ACTIVE_HEALTHY` on PostgreSQL 17.11. The live database is populated and is **not** an empty install target. Observed counts:

| Data | Count |
|---|---:|
| `auth.users` | 5 |
| `public.institutions` | 4 |
| `public.profiles` | 2 |
| `public.institution_memberships` | 1 |
| `public.invitations` | 1 |
| `public.audit_log` | 41 |
| `public.test_definitions` | 16 |
| `public.sur20_barmes` | 8 |
| Students / results / attendance / messages | 0 each |

There were 29 numbered migrations through 0029, plus two retained migration-history entries named `invitation_auto_activation` and `rollback_invitation_auto_activation`. Those historical entries were preserved. No bootstrap replay, reset, table drop, row deletion or account deletion was performed.

## 3. Additive migrations applied and verified

| Migration | Hosted version | Change | Verification |
|---|---|---|---|
| 0030 attendance note | `20261201145223` | Adds nullable `public.attendance.note` | Column exists as nullable `text` |
| 0031 Coach conversations | `20261201145406` | Ensures Coach `conversations.write` permission | Permission present in Coach catalog |
| 0032 invitation expiry cron | `20261201145657` | Adds a restricted scheduled expiry helper and hourly job | Job active; helper owner `postgres`, SECURITY DEFINER, empty search_path, EXECUTE only for `postgres` |

The scheduled expiry helper was manually invoked once and returned `0`; the current invitation expires in the future. The existing invitation was not changed. Redemption-time expiry checks remain authoritative.

## 4. Edge Functions observed live

- `invitation-email`: active v8
- `invitation-expiry`: active v4
- `membership-decision`: active v4
- `account-management`: active v3

No Edge Function was redeployed in this pass. The deployed `invitation-email` source is newer than the copy in the ZIP; compare and reconcile those files before the next Edge Function deployment. In particular, review resend token rotation and the wording that distinguishes Auth accepting a request from actual inbox delivery.

## 5. Validation results on the extracted source

- `node scripts/verify-static.mjs`: 48 passed, 0 failed, 1 skipped (49 total).
- Production static bundle configuration: public publishable key substituted for the placeholder; HTML references the new immutable bundle name; service-worker cache advanced to v5; Node syntax checks passed for the JS bundle and both service-worker files.
- `node supabase/tests/run-static-checks.mjs`: 298 passed, 0 failed.
- Targeted tests `tests/db.test.js` and `tests/roles-and-invitations.test.js`: 36 passed, 0 failed.
- Full `node --test tests/*.test.js`: 163 passed; 6 test files could not start because `jszip` was not installed. These were dependency-loading failures, not reported assertion failures.
- `npm ci --no-audit --no-fund` and an offline-preferred retry both timed out. Therefore no fresh Vite build or fresh production `dist/` was certified in this environment. The existing `dist/` was preserved.

## 6. Remaining external blockers / handoff

- GitHub repository reads succeeded, but GitHub write operations returned HTTP 403 `Resource not accessible by integration`. Branch creation and file creation were not completed.
- The authenticated browser automation path was not started because its wallet balance was negative (`-$0.02`). The GitHub browser write step remains pending until the wallet is funded.
- Cloudflare was not accessed or modified, per the owner's instruction.
- Supabase leaked-password protection is currently disabled; this is an Auth dashboard security setting and was not changed in this pass.
- The release working copy now contains the project's public `sb_publishable_` key in `.env.production` and in a newly named static JS bundle. The previous bundle was retained for rollback, the HTML now points to the patched bundle, and the PWA cache version was advanced to v5. The key is a public browser key, not a service-role secret. Cloudflare build settings should still define `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` for future rebuilds; never put a service-role key in a `VITE_` variable.

## 7. Safety record

- No destructive SQL or clean-install bootstrap was executed.
- No application data, users, institutions, membership, invitation or audit history was deleted.
- No external SMTP service was added.
- No GitHub main-branch changes were made.
- No Cloudflare deployment, DNS change or secret modification was made.
- `MASTER_SETUP.sql` remains a clean-install artifact for a brand-new empty project only; do not run it against the populated hosted project.
