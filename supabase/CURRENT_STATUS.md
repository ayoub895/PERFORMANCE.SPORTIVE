# CURRENT STATUS — new target vs historical records

**Date:** 5 December 2026  
**Target project:** `sfgoqejvbyrbboxluult` — `https://sfgoqejvbyrbboxluult.supabase.co`  
**Owner:** `ayoubmalleh772@gmail.com` / `daf76198-448d-43c9-924a-6445178d429a`

## What is verified

- The local package targets the new project reference and URL.
- The local migration chain is `0001`-`0037`. Migration `0035` adds `sur20_barmes.scale` and its `('integer','quarter')` constraint in an additive/idempotent way. Migration `0036` mirrors the hosted PostgREST `authenticator` schema-usage repair. Migration `0037` adds the comprehensive training-year archive and permanent-deletion RPCs (`app.archive_training_year`, `app.year_cleanup_counts`, three-argument `app.permanently_delete_year`) plus the limited retention-cleanup bypass; it is local/additive and **not applied** to the new target.
- `npm test` = 226/226, `npm run verify:static` = 49/49, `npm run test:supabase` = 321/321, `npm run build` = PASS, `npm run verify:release` = 9/9.
- The production `dist` contains the new project URL/ref and the new owner UUID; it contains no legacy UUID/ref.
- The new project's Auth gateway is reachable: `GET /auth/v1/health` = HTTP 200 with `sb-project-ref: sfgoqejvbyrbboxluult`; `GET /auth/v1/settings` = HTTP 200.

## What is NOT verified

- Owner sign-in: the provided password was rejected with `invalid_credentials`. The account is confirmed per the owner, but the password must be reset in Supabase Dashboard before retrying.
- Live RLS behavior under a real owner session, Storage, Edge Functions, Cron, `sur20_barmes.scale` and migration `0037` remain unverified. A read-only hosted inspection on 2026-12-05 observed: institutions=1, profiles=1, institution_memberships=0, invitations=0, invitation_events=0, auth.users=3, and `audit_log` retaining six invitation-deletion operations. Migration `0037` is local/additive and was not applied; applying it requires explicit approval and SQL/dashboard access.
- Real email delivery, Arabic PDF visual verification, GitHub push and Cloudflare deployment.

## 2026-12-05 live reconciliation

- `GRANT USAGE ON SCHEMA app TO authenticator` was applied on the hosted project as `repair_app_schema_usage_for_postgrest_authenticator` and verified read-only: `authenticator` and `authenticated` have `USAGE` on `app`, `app` is present in `pgrst.db_schemas`, and `authenticated` can execute `app.my_context()` and `app.accept_invitation(text)`.
- Migration `0036` mirrors this grant locally (idempotent; no table, row, policy, function or role membership change).
- Migration `0037` mirrors the comprehensive year archive and permanent-deletion design locally: it adds `training_years.archived_at/archived_by/archive_reason/archive_counts`, the private `app_private.can_manage_year` predicate, the transaction-local `app.retention_cleanup` append-only bypass, the read-only `app.year_cleanup_counts`, `app.archive_training_year` and the three-argument `app.permanently_delete_year`. It is local/additive and was not executed; no hosted SQL change was performed by this pass.
- The previously rejected owner password was not retried or guessed; no credential was used in this pass. No application row was created, modified or deleted.

## Historical documents

All files under `docs/` dated 2026-12-01 or earlier describe the previous hosted project. They were retargeted to the new reference only for navigation. They are **not** a verification of the new target and must not be used as current production status. Migrations `0035`, `0036` and `0037` are not part of their historical ledger.

## Safety

The only hosted SQL change recorded in this reconciliation is the `authenticator` schema-usage repair documented above, which was applied and verified read-only. This pass performed no additional SQL, no migration, no reset and no data deletion or production write. No `service_role` key is used in the frontend. The publishable key is a public browser key and is excluded from the source ZIP via `.env.production` exclusion.
