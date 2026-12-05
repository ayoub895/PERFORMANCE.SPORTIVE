# Remaining Issues — 2026-12-01

## Not tested

1. Live Supabase migration replay for all 31 migrations.
   - Reason: no `psql`, `pg_ctl` or `supabase` CLI is installed.
   - Required action: apply the complete chain to a disposable, empty Supabase test project and stop on the first SQL error.

2. Live RLS, RPC grants, Auth lifecycle, Storage and Edge Function validation.
   - Reason: no isolated Supabase test project was connected.
   - Required action: run real test identities for Platform Owner, Director, Admin and Coach, including cross-institution access checks.

3. Full browser E2E for all 24 pages under every role and import/export workflows.
   - Covered: role login, navigation sweep for Coach/Admin, Platform Owner institution selection, conversations and private notebook separation.
   - Not covered: exhaustive CRUD, file upload/download, invitation acceptance, permanent deletion and report export under each role.

## Non-blocking observations

1. Vite build warning: main JavaScript chunk is 2,292.01 kB (gzip 817.65 kB), above the default 500 kB warning threshold.
   - Impact: performance only; build succeeds.
   - Suggested future work: code splitting/dynamic imports. Not required for validation.

2. Top-level `README.md` is minimal (`# PERFORMANCE-SPORTIVE`).
   - The detailed installation and migration documentation is in `supabase/README.md` and `supabase/docs/`.
   - No functional defect; documentation placement could be clarified in a future release.

3. `MASTER_SETUP.sql` is a clean-install artifact for a new empty database only.
   - It must not be run on the existing hosted project.

## Implemented in this mission

- Added password-change UI and `changePassword()` using Supabase Auth `updateUser`.
- Changed invitation visibility so Directors/Admins of an institution see all invitations of that institution; added migration 0032 for hourly invitation expiry when pg_cron is enabled.
- Added safe student archive/restore/permanent-delete helpers and expanded archive permission to Platform Owner.
- Updated tests and documentation for the new behavior.

## Still pending

1. Live Supabase migration replay for all 32 migrations.
2. Live RLS/RPC/Edge/Storage/Auth validation.
3. Full browser E2E for all pages and CRUD workflows.
4. Manual enablement of pg_cron in Supabase before the hourly job is active.

## Production readiness

NOT CERTIFIED. Local static, unit, build, ZIP and browser navigation checks pass, but live
Supabase runtime, RLS, migrations and complete browser workflows have not been validated.
