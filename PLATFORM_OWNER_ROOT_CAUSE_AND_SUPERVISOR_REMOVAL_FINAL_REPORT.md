# PLATFORM OWNER ROOT CAUSE AND SUPERVISOR REMOVAL FINAL REPORT

**Project:** `C:\Users\Admin\Documents\Default Project\tadrib-appjet-source\P.S.F\PERFORMANCE-SPORTIVE-FULL-AUDIT-REPAIR\PERFORMANCE-SPORTIVE`  
**Date:** 2026-11-29  
**Scope:** Definitive Supervisor removal, Platform Owner root-cause repair, invitation/institution flow source repair, read-only Supabase inspection, pending migration preparation.  
**Production changes:** **None applied**. No Supabase SQL/migrations/Auth/RLS/Storage/Edge/secrets/config changes, no real invitation emails, no GitHub push, no Cloudflare deploy/publish, no `dist/` replacement, no data deletion.

## 1) Executive summary

- **Supervisor removal in source:** Completed across active source layers (permissions/catalog/role mapping, local domain DB, Supabase adapter/repositories/services, UI/i18n, edge functions, tests, static checks, docs-facing keys in touched files). Legacy SQL migration history was **not rewritten**; a forward-only migration `20261129122336_0022_remove_supervisor_use_platform_owner.sql` was prepared for approval.
- **Platform Owner permissions:** `platform_owner` retains platform permissions and receives the platform authority previously tied to Supervisor flows: `platform.institutions.write`, `platform.users.write`, `platform.invitations.write`, `platform.audit.read`, `reports.view`, `years.view`. `programs.write` remains excluded for Platform Owner (director/admin only), as previously fixed.
- **Platform Owner identity:** Only `ayoubmalleh772@gmail.com` / `beb2a281-9927-4de3-a791-5d734efe84c4` is treated as Platform Owner. Identity guards remain server-side in SQL migration/RPC design and client-side fail-closed in permissions.
- **Root causes confirmed (source/SQL):** see Section 3. Primary causes are legacy Supervisor sentinel/model drift across SQL RPCs/policies/role-permissions and client compatibility paths, plus incomplete role-model consolidation. Invitation flow had no fake-success change required in code path; edge function already fails closed and revokes token on delivery failure, but production email delivery cannot be proven without authorized Supabase/Auth config/runtime evidence.
- **Build:** Passed in separate output `dist-audit/` (`✓ built in 5.23s`); existing `dist/` was **not replaced**.

## 2) Confirmed defects count

| # | Defect | Status |
|---:|---|---|
| 1 | Supervisor role still present/normalizable in active source paths | **Confirmed, fixed in source** |
| 2 | `isPlatformSupervisor`/supervisor naming and logic spread across source/tests | **Confirmed, fixed in source** |
| 3 | SQL role model still had supervisor sentinel/RPC/policy/table naming dependencies | **Confirmed, migration prepared (not applied)** |
| 4 | Platform Owner institution-access table/RPC naming legacy (`supervisor_institution_access`) | **Confirmed, migration prepared; source has compat read fallback** |
| 5 | Supervisor audit/grant/revoke RPCs still present in SQL model | **Confirmed, migration prepared to replace/fail-close** |
| 6 | i18n/settings contained supervisor-only key references | **Confirmed, fixed in source** |
| 7 | Live Supabase production state cannot be fully verified with available credentials | **Confirmed limitation** |
| 8 | Real invitation email delivery not provable in this environment | **Confirmed limitation (no real email sent)** |

**Total confirmed defects:** 8 (6 source/SQL-model defects addressed in source/migration prep; 2 verification limitations).

## 3) Root causes and evidence

| Defect | Root cause | Evidence | Fix | Verification |
|---|---|---|---|---|
| Supervisor accepted/normalized | `permissions.normalizeRole` mapped `supervisor` to `platform_owner`; `isPlatformSupervisor` alias existed; db/dbAdapter had supervisor mappings. | `src/lib/permissions.js` pre-fix lines had supervisor alias/normalization; grep showed supervisor in src. | Removed supervisor normalization (fail closed to `''`), removed supervisor alias export, replaced `isPlatformSupervisor` usages with `isPlatformOwner`. Narrow migration-compat kept only for exact PO identity in dbAdapter read path. | `node --test` 194 pass; new `tests/platform-owner-supervisor-removal.test.js` 7 pass. |
| Supervisor in DB authorization model | Historical migrations used `supervisor` enum sentinel, `supervisor_institution_access`, supervisor-named RPCs, supervisor checks in RLS/helpers. | 0010/0014/0020/0012/0007-0009 contain supervisor refs; static SQL audit map. | Added forward-only `20261129122336_0022_remove_supervisor_use_platform_owner.sql` (pending approval) to make platform_owner native, rename/compat access table, replace/fail-close supervisor RPCs, update role_permissions, RLS/helpers. | Static SQL checks 264/264 pass; migration not applied to production. |
| PO institution access legacy table | PO explicit access stored in `supervisor_institution_access`; source read it directly. | `dbAdapter` read `supervisor_institution_access`; 0014 wrote it. | Source now tries `platform_owner_institution_access` then falls back to legacy table for pre-migration compatibility; migration renames/copies and creates compat view. | Code inspection, build/tests pass. |
| Supervisor UI/i18n remnants | Settings/i18n used `settings.supervisorOnly/supervisorAccessHelp`. | SettingsPage/i18n grep. | Replaced with platform-owner keys/text. | Build/tests pass. |
| Invitation flow false confidence risk | Need to ensure no fake delivery. | `supabase/functions/invitation-email/index.ts` already revokes token on delivery failure and returns `emailSent` only on deliver success. | Preserved fail-closed behavior; no external provider added. `membership-decision` remains honest (`notified:false`, `auth_email_flow_is_auth_only`). | Source inspection; no real email test run. |
| Production verification gap | No service-role/admin credentials; anon REST blocked. | Read-only probe: `/rest/v1/` OpenAPI 401, table probes 401 permission denied with anon key. | Reported limitation; no secrets exposed. | Probe script output captured (redacted). |

## 4) Why previous fixes were not sufficient

- Previous work made Platform Owner functional in many places but kept Supervisor as a **compatibility sentinel** in SQL and as normalization logic in source. That left dual-role drift, supervisor-named objects, and future regression risk.
- PO data isolation and `programs.write` were fixed earlier, but the role model itself was not definitively removed.
- The Supabase production model may still contain supervisor-era objects/RPC/policies until migration 0022 is reviewed and applied.

## 5) Files changed (substantive vs formatting)

**Substantive supervisor-removal / PO repair:**
- `src/lib/permissions.js` - removed supervisor normalization/alias; fail-closed.
- `src/lib/db.js` - replaced supervisor checks/naming with Platform Owner; approval helper renamed.
- `src/lib/supabase/dbAdapter.js` - removed active supervisor acceptance except narrow exact-PO migration-compat read; tolerant access-table read (`platform_owner_institution_access` fallback to legacy).
- `src/lib/supabase/repositories.js` - comment/wording cleanup.
- `src/lib/supabase/authService.js` - comment cleanup.
- `src/lib/supabase/invitationService.js` - comment cleanup.
- `src/pages/SettingsPage.jsx` - supervisor keys replaced by platform-owner keys.
- `src/lib/i18n.js` - platform-owner keys/text; removed supervisor-only active key usage.
- `supabase/MASTER_SETUP.sql` - embedded 0022 pending migration block (append).
- `supabase/migrations/20261129122336_0022_remove_supervisor_use_platform_owner.sql` - **new forward-only migration, PENDING APPROVAL**.
- `tests/platform-owner-supervisor-removal.test.js` - **new** mission coverage.
- `tests/roles-and-invitations.test.js` - updated supervisor expectation to fail-closed.

**Formatting-only / import-dedupe churn:** many files in `src/` and `tests/` were reformatted by an import-dedupe pass (see diff list). Behavior validated by tests/build.

**Diff summary vs backup `PERFORMANCE-SPORTIVE-BACKUP-20261129-supervisor-removal`:** 70 files changed/added (including 0022 migration, new test, MASTER_SETUP append, and formatting churn). `dist/` unchanged; `dist-audit/` generated separately.

## 6) Before/after summary

| Area | Before | After (source) | After (production DB) |
|---|---|---|---|
| Role catalog | supervisor compatibility remained in code/SQL | supervisor removed/fail-closed in source; ROLE_KEYS 4 roles only | **Pending migration 0022 approval/apply** |
| normalizeRole(supervisor) | returned `platform_owner` | returns `''` (fail closed) | N/A |
| Platform Owner permissions | had platform perms; legacy supervisor sentinel in SQL | explicit platform_owner perms incl. invitations/institutions/users/audit/reports/years; no programs.write | pending migration 0022 |
| Supervisor access table | `supervisor_institution_access` | source tolerant read; migration renames to `platform_owner_institution_access` + compat view | pending migration 0022 |
| Supervisor RPCs | grant/revoke/supervisor_audit active in old SQL | migration replaces/fail-closes; platform_owner_audit/set_institution_access native | pending migration 0022 |
| Invitations | fail-closed email already present | unchanged fail-closed delivery; no external provider | depends on Supabase Auth email config/runtime |
| Build artifact | dist previously built in session | `dist-audit/` built, `dist/` untouched | N/A |

## 7) Final Platform Owner permissions

Platform Owner (`ayoubmalleh772@gmail.com` only): `platform.institutions.write`, `platform.users.write`, `platform.invitations.write`, `platform.audit.read`, `reports.view`, `years.view`.  
**Excluded:** `programs.write` (director/admin only).  
Institutional operational mutations remain governed by scoped role/permission checks; PO read visibility is platform-wide but not a blanket write grant.

## 8) Supervisor removal proof (source layers)

- **Permissions/catalog:** `ROLE_KEYS` has no supervisor; `normalizeRole('supervisor') === ''`; no `isPlatformSupervisor` export.
- **DB/local domain:** supervisor checks renamed to Platform Owner; no active supervisor approval path name.
- **Supabase adapter:** tolerant access table read; no active supervisor role acceptance except narrow exact-PO migration-compat guard marked in comments.
- **Edge functions:** no supervisor role dependency; PO checks remain `platform_owner`.
- **UI/i18n:** supervisor-only keys replaced.
- **Tests:** new test asserts supervisor rejected/fail-closed.
- **SQL:** old migrations preserved; 0022 prepared to remove/neutralize supervisor objects in DB.

**Residual supervisor strings:** only in historical migration files (intentionally preserved), migration 0022 (intentional removal/compat handling), dbAdapter narrow migration-compat comments/guards for exact PO identity, and static-check script expectations that still pass against historical+new SQL. No active UI role path accepts supervisor.

## 9) Platform Owner account status (no secrets)

- **Email:** `ayoubmalleh772@gmail.com`
- **UUID:** `beb2a281-9927-4de3-a791-5d734efe84c4`
- **Expected role:** `platform_owner` only for this identity.
- **Secrets exposed:** none. No service role key, anon key value, passwords, or tokens included in report.

## 10) Supabase actual read-only findings

- **Project ref:** `dnauaplmyccplqxfjzur` (`https://dnauaplmyccplqxfjzur.supabase.co`) from `.env.production`.
- **Read-only probe (anon key, redacted):** `GET /rest/v1/` returned 401; `institutions/profiles/invitations` probes returned 401/42501 permission denied for anon. No table data accessible with anon.
- **Service credentials:** none found in workspace env files. Could not inspect Auth users/profiles/memberships/invitations/policies/RPCs/logs/storage/edge config directly.
- **Conclusion:** Live production state is **not fully verifiable** from this environment. Source and migration review indicate what must be applied after approval.

## 11) Migration(s) prepared - PENDING EXPLICIT APPROVAL

### `supabase/migrations/20261129122336_0022_remove_supervisor_use_platform_owner.sql`
**Do not apply without explicit approval.**

Planned changes:
- Safety check: abort if exact PO profile (`ayoubmalleh772@gmail.com` / `beb2a281...84c4`) missing.
- Normalize `profiles.platform_role`: only that identity may be `platform_owner`; other supervisor/platform_owner rows nulled.
- Enforce membership/invitation role constraints excluding supervisor/platform_owner.
- Rename/copy `supervisor_institution_access` to `platform_owner_institution_access`; add compat view for old name.
- Rebuild role permissions: `platform_owner` gets required platform permissions; supervisor removed from role_permissions.
- Replace core auth helpers: `current_role`, `is_platform_owner`, `is_active_user`, `accessible_institution_ids`, `can_access_institution`, `role_for_institution`, `has_permission`, `can_invite_role` as platform_owner-native.
- Replace `platform_owner_audit`; fail-close legacy `supervisor_audit`.
- Replace `my_context` without supervisor sentinel.
- Replace `approve_membership` / `reject_membership` as Platform Owner only.
- Replace `platform_owner_set_institution_access`; fail-close `grant_supervisor_access` / `revoke_supervisor_access`.
- Replace `expire_invitations` for Platform Owner.
- Update RLS/policies/grants for renamed access table.
- **No data deletion.** No Auth user creation/deletion. No UUID/email changes.

**Risk notes:** enum label `supervisor` may remain in `public.app_role` (Postgres limitation) but becomes unusable; compat view added for renamed table; thorough staging validation required before production.

## 12) Tests and build

| Check | Result |
|---|---|
| `node supabase/tests/run-static-checks.mjs` | **264/264 PASS** |
| `node --test tests/*.test.js` | **194 pass, 0 fail** |
| New `tests/platform-owner-supervisor-removal.test.js` | **7 pass, 0 fail** |
| `node ./node_modules/vite/bin/vite.js build --outDir dist-audit` | **PASS** (`✓ built in 5.23s`, separate output; pre-existing chunk-size warning) |
| `dist/` replaced? | **No** (build used `dist-audit`) |
| Real invitation email delivery | **Not tested** (would require real send; forbidden) |
| Cloudflare deploy/publish | **Not performed** |

## 13) Cloudflare / dist status

- Existing `dist/` left untouched.
- `dist-audit/` created by local build for verification only.
- Wrangler config in source points to `./dist`, SPA fallback, worker name `sport-performance` (not `sport`). No Cloudflare config/publish changes made.
- Published production parity with current source cannot be proven from this environment.

## 14) What was fixed vs. what awaits approval

**Fixed in source/local artifacts:**
- Supervisor removed/fail-closed in active source role model, UI keys, db logic, Supabase adapter/repo/service comments and compat handling.
- Platform Owner identity guards preserved.
- PO permissions aligned (including invitation/institution/audit/reports/years; no programs.write).
- Invitation fail-closed behavior preserved.
- Forward-only migration 0022 prepared.
- Tests and build pass.

**Requires explicit approval before execution:**
- Apply `20261129122336_0022_remove_supervisor_use_platform_owner.sql` (and any dependent staged validation) to Supabase production.
- Verify live Supabase Auth users/profiles/memberships/invitations/RLS/RPCs/Edge Function deployment/env after approval.
- Real email delivery verification in a controlled, authorized environment.
- Any Cloudflare publish.

## 15) Final status

**ROOT_CAUSE_CONFIRMED_DATABASE_MIGRATION_PENDING_APPROVAL**

Root causes were confirmed in source/SQL model and repaired in source with passing local tests/build. Definitive production removal of Supervisor-era DB objects and full live DB/Auth flow verification require explicit approval to apply the prepared migration and perform authorized Supabase validation.