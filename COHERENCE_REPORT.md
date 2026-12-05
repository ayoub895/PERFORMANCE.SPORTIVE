# PERFORMANCE SPORTIVE — Coherence Report

## UI ↔ Business logic ↔ Services ↔ Data ↔ SQL ↔ RLS ↔ Edge Functions ↔ Tests

| Layer | Evidence |
|---|---|
| UI | React pages in `src/pages/`, shared UI in `src/components/ui.jsx` |
| Business logic | `src/lib/db.js`, `src/lib/calc.js`, `src/lib/analysis.js`, `src/lib/office.js`, `src/lib/permissions.js` |
| Services | `src/lib/supabase/*.js` (auth, account, invitation, repositories, dbAdapter) |
| Data model | `supabase/migrations/0001..0022`, `supabase/MASTER_SETUP.sql` |
| SQL/RPC | `client.schema('app').rpc(...)` (46 schema-scoped calls, 0 legacy `app.` calls) |
| RLS | Policies in `0009_rls_policies.sql` and later repairs |
| Edge Functions | `supabase/functions/*` (4 functions + shared server) |
| Tests | 209 unit tests + 49 static + 264 supabase static checks |

## Verified invariants
- No `.rpc('app....')` legacy calls in source/built assets (verified by zip verifier).
- Multi-institution scoping enforced by `institution_id` and RLS (tested in `institution-access-repair.test.js`, `platform-owner-*` tests).
- Invitation matrix: Platform Owner→Director/Admin/Coach; Director→Admin/Coach; Admin→Coach; Coach→none (tested).
- Test keys limited to hold, forearm, abs, navette (no fifth duplicate test).
- Hooper total range 4-28; indicators 1-7.
- BMI adult classification only at age >= 18.
- Rehabilitation marker persists for 2 attended sessions, not calendar days.

## Known gaps
- Runtime verification against a live Supabase project was not performed (by safety policy).
- E2E and visual regression tests not present.
- Bundle size warning remains.
