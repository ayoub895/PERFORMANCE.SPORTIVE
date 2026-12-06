# PERFORMANCE SPORTIVE — source package status

**Updated:** 6 December 2026  
**Target reference:** `sfgoqejvbyrbboxluult`  
**Target URL:** `https://sfgoqejvbyrbboxluult.supabase.co`  
**Owner identity:** `ayoubmalleh772@gmail.com` / `daf76198-448d-43c9-924a-6445178d429a`

## Scope of this document

This file describes the source package only. No Supabase connection, SQL execution, Edge Function deployment, Auth email delivery, GitHub push or Cloudflare deployment was performed while preparing the 6 December ZIP.

## Source changes in this package

- Migration `0038_invitation_acceptance_immediate_activation` aligns the invitation RPC with immediate membership activation. The client relies on the Auth invitation/magic-link session, sets the recipient-chosen password, and does not call `signUp()` again for an Auth user already created by the invitation flow.
- Migration `0039_year_scoped_program_cleanup` adds optional `programs.training_year_id`, tracks that relationship in program deletion metadata, exposes authorised Storage paths for year cleanup, and removes year-linked program metadata/audit copies when the year is archived or permanently deleted.
- Programs uploaded while a training year is selected are linked to that year. Institution-wide programs (`training_year_id IS NULL`) remain separate and are preserved during year cleanup.
- `supabase/MASTER_SETUP.sql` was regenerated from the numbered migration files. It is for a new empty Supabase project only; do not run it against the existing project.

## Local verification performed

- `npm run verify:static`: 31/31 passed.
- `node supabase/tests/run-static-checks.mjs`: 328/328 passed.
- Focused invitation, role, RPC, UI and year-cleanup regression suites: 58/58 passed.
- Full `npm test`: 180 passed, 6 failed because the environment could not complete dependency installation; the missing modules were `jszip` and `@supabase/supabase-js`.
- `npm run build` was not completed. The bundled `dist/` remains inherited from the uploaded 5 December ZIP. `verify-release-assets` reports that the production bundle does not yet contain the repaired invitation flow (9/10 checks passed).

## Live verification not performed

Real Auth invitation delivery, PKCE session restoration in a browser, live `app.accept_invitation`, live RLS, Storage deletion, migration application, and production deployment were not exercised. Migrations 0038 and 0039 are included locally but were not applied to Supabase.

## Remaining source inputs / limitations

- The original numeric male/female BARÈME tables are not present in the uploaded ZIP. The source contains draft/empty tables. No values have been invented or substituted; the exact official tables must be supplied before that portion can be completed.
- Historical program-deletion archive records created before `training_year_id` existed may not contain enough information to identify their training year. They are not automatically assigned to a year.
- App-managed year records and Storage objects are addressed by migration 0039 and the application Storage API. External managed Supabase backups were not inspected or altered.

## Next required local build

After dependencies are available, run `npm ci`, `npm run build`, and `npm run verify:release` before deploying. Do not deploy the inherited `dist/` folder from this package as-is.
