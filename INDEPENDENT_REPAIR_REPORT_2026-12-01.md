# Independent repair and package report — 2026-12-01

## Scope

This report records local repairs made to the user-provided `PERFORMANCE-SPORTIVE-FINAL(1).zip` extraction. The original uploaded ZIP was not modified. The repaired package is built from a separate working copy.

The review covered source code, role/permission configuration, UI navigation, Supabase migrations 0001–0031, generated `MASTER_SETUP.sql`, tests and the pre-existing production build output.

## Repairs completed

### SQL and migration ordering

1. Replaced all HTML-escaped `&lt;&gt;` operators in `20261130145606_0023_conversation_tenant_integrity.sql` with native PostgreSQL `<>` operators. The generated `supabase/MASTER_SETUP.sql` was regenerated from the migration sources after this change.
2. Qualified the outer tenant columns in `20261130151746_0029_fix_conversation_creator_persistence_rls.sql`: the participant policy correlates to `conversation_participants.institution_id`, and both message policies correlate to `messages.institution_id`.
3. Renamed the attendance-note migration from `0030_attendance_note.sql` to `20261130151800_0030_attendance_note.sql`. Its internal migration number remains 0030, while the Supabase CLI version prefix now sorts after the recorded 0023–0029 timestamp versions.
4. Added `20261201120000_0031_enable_coach_conversations.sql`. This additive migration grants `conversations.write` to the Coach permission catalog while preserving existing Coach permissions.
5. Updated `supabase/docs/MIGRATION_ORDER.md` and `supabase/README.md` to describe the complete chain and distinguish internal migration numbers from Supabase CLI timestamp versions.

### Frontend and permissions

1. Added `conversations.write` to the Coach frontend permission set.
2. Changed the navigation visibility rule so Coaches can see Conversations when they have that permission; the private Notebook remains visible and separately permission-gated.
3. Updated the Coach permission exception constant and role documentation.
4. Updated the pre-existing `dist` JavaScript bundle with the same narrowly scoped permission/navigation changes because a fresh Vite build could not be run in this environment. No unrelated bundle code was changed intentionally.
5. Added/updated regression tests to prove Coach can create a same-institution conversation and send a message, while cross-institution conversation creation remains forbidden.

## Verification performed

| Check | Result | Notes |
|---|---:|---|
| Targeted domain/role tests | 36/36 passed | `tests/db.test.js` and `tests/roles-and-invitations.test.js` |
| `npm run verify:static` | 48 passed, 0 failed, 1 skipped | 49 checks total |
| `npm run test:supabase` | 295/295 passed | Static source checks only; does not execute SQL or connect to Supabase |
| Full `npm test` | 163 passed, 6 failed to start | The six test files could not load missing `jszip` / `@supabase/supabase-js` packages from the incomplete `node_modules` directory; no assertion failure was reported in those six files |
| `npm run build` | Not completed | `vite: not found`; dependency installation via `npm ci` timed out |
| Supabase migration replay | Not performed | No PostgreSQL/Supabase test database was connected |
| Live RLS / grants / RPC / Edge / Storage | Not verified | Requires an isolated Supabase test project |
| Full browser E2E | Not completed | The existing dist bundle was updated narrowly, but a fresh browser E2E suite and clean Vite rebuild were not available |

## Migration version order

The package contains 31 numbered migrations. Their internal labels are sequential 0001–0031. Their filename version prefixes are strictly increasing for Supabase CLI: 0001–0022, then timestamped 0023–0030, then timestamped 0031. The static Supabase checker now validates this ordering and checks the repaired SQL/permission invariants.

## Safety boundaries

- No remote Supabase database was contacted or changed.
- No migration was applied.
- No data, tables, records, users, institutions or historical migration files were deleted.
- No GitHub push or Cloudflare deployment was performed.
- The original uploaded ZIP remains unchanged.

## Remaining blockers before production

1. Install dependencies successfully in a normal Node/npm environment and rerun all tests and a fresh Vite build.
2. Apply the complete chain to a disposable, empty Supabase test project and stop on any SQL error.
3. Verify RLS tenant isolation, role permissions, RPC grants, Edge Functions, Auth lifecycle and Storage using real test identities.
4. Run browser E2E tests for the full role matrix and file import/export workflows.
5. Compare the test-project schema and migration history with the intended deployment target before any production action.

**Release status: repaired local source package; not certified for production deployment.**
