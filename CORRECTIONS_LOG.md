# CORRECTIONS LOG

**Mission:** Mission 2 — exhaustive functional audit  
**Date:** 2026-12-01  
**Scope:** local source only. No remote Supabase operation, no Edge Function deployment, no GitHub push, no Cloudflare deployment, no secret disclosure.

---

## 1. Safety backup

Created before any Mission 2 edit:

| Item | Value |
|---|---|
| Backup ZIP | `_BACKUP_MISSION2/PERFORMANCE-SPORTIVE-FINAL_before_mission2.zip` |
| SHA-256 | `4769A2BDCEFB45E4E6A871616AEBDEEF4C0A8795A42529F8E7339DC8F11A3A80` |
| Source copy | `_BACKUP_MISSION2/source` |
| Baseline ZIP | `PERFORMANCE-SPORTIVE-FINAL.zip` (Mission 1) |

All edits below preserve existing files and history. Nothing was deleted from the delivery except the temporary local draft migration name that was renamed before release.

---

## 2. Correction C01 — Local demo bootstrap crash

**File:** `src/context/AppContext.jsx`

**Change:**
- imported `ensureSeeded` and `readSession`;
- on a fresh local-demo browser, seed the database before rendering the login form;
- restore a still-valid session only after the seeded user list exists;
- keep storage failures fail-closed (stay logged out).

**Reason:** a fresh browser had `db = null`, causing `TypeError: Cannot read properties of null (reading 'users')` during login.

**Verification:** fresh-profile login, dashboard render, reload and logout all pass.

---

## 3. Correction C02 — Attendance note persistence

**Files:**
- `src/lib/db.js`
- `src/lib/supabase/dbAdapter.js`
- `supabase/migrations/0030_attendance_note.sql` (new)
- `src/lib/export/datasets.js`

**Changes:**
- `saveAttendance` now reads `rec.note`, trims it, limits it to 2,000 characters, stores it on insert and update;
- the Supabase attendance domain maps the `note` column;
- migration `0030` adds `attendance.note text` with `if not exists` (safe additive change);
- attendance export includes a `Note` column and value.

**Reason:** the UI collected notes, but they were dropped before storage; the column did not exist in SQL.

**Verification:**
- note “ملاحظة بعد الإصلاح” saved;
- reload restored the note;
- late-minutes edit preserved the note;
- unit test asserts save/update/reload-like read;
- export definition includes the note.

---

## 4. Correction C03 — Latest measurement ordering

**Files:**
- `src/lib/db.js`
- `src/pages/MeasurementsPage.jsx`

**Changes:**
- `studentSummary` sorts measurements newest-first by date;
- `MeasurementsPage` no longer reverses the already-correct list.

**Reason:** every consumer assumed index 0 was the latest measurement, but the summary was ascending by date. Comparisons, cards and reports could show the oldest measurement as current.

**Verification:**
- 2026-12-01 correctly shown as latest, 2026-11-01 as previous;
- chart remains chronological;
- new unit test asserts `['m-new', 'm-mid', 'm-old']` ordering.

---

## 5. Correction C04 — Migration loader and static-check coverage

**Files:**
- `scripts/build-supabase-package.mjs`
- `supabase/tests/run-static-checks.mjs`
- `supabase/migrations/20261130145606_0023_conversation_tenant_integrity.sql`
- `supabase/migrations/20261130150035_0024_restrict_application_function_execution.sql`
- `supabase/migrations/20261130150637_0025_restore_least_privilege_private_helper_grants.sql`
- `supabase/migrations/20261130150729_0026_add_missing_foreign_key_indexes.sql`
- `supabase/migrations/20261130150832_0027_optimize_auth_rls_initplan.sql`
- `supabase/migrations/20261130151655_0028_allow_creator_to_read_new_conversations.sql`
- `supabase/migrations/20261130151746_0029_fix_conversation_creator_persistence_rls.sql`
- `supabase/MASTER_SETUP.sql` (regenerated)

**Changes:**
- accept both `0001_*.sql` and `20261130145606_0023_*.sql` filename patterns;
- sort migrations by their internal migration number, not the raw filename prefix;
- add standard `Migration 00NN` headers to the seven reconstructed migrations;
- update `MASTER_SETUP.sql` marker parsing for 14-digit versions;
- skip only the dynamic policy-catalog template in migration 0027 when enforcing the “policy must target authenticated” static rule; literal policies are still checked;
- regenerate `MASTER_SETUP.sql` so it embeds `0001`–`0030` exactly once, in order.

**Reason:** the seven reconstructed migrations were silently excluded from the one-shot bootstrap and from all static checks. This meant a fresh installation would miss tenant-integrity constraints, least-privilege function grants, foreign-key indexes, RLS initPlan optimization and conversation creator fixes.

**Verification:**
- `MASTER_SETUP.sql` now lists 30 migrations, including `0023`–`0030`;
- `npm run test:supabase` → 288/288 passed (was 267 checks with 1 failing before regeneration; 264/264 in Mission 1 because the seven files were skipped);
- `npm run verify:static` → 49/49.

---

## 6. Correction C05 — Migration numbering collision

**File:** `supabase/migrations/0030_attendance_note.sql`  
**Renamed from:** `0023_attendance_note.sql`

**Reason:** the hosted project already records a different migration 0023. The new change must follow hosted migration 0029.

**Verification:** build order is `0001…0022, 0023…0029, 0030`; static checks pass.

---

## 7. Correction C06 — Tests for corrected behaviour

**File:** `tests/bmi-absences-audit-fixes.test.js`

**Added tests:**
1. attendance notes are saved, updated and preserved across a reload-like read;
2. student summary exposes measurements newest-first, so index 0 is the real latest BMI.

**Result:** the file now runs 16 tests, all passing; the full suite runs **211/211**.

---

## 8. Build outputs refreshed

| Output | Action |
|---|---|
| `supabase/MASTER_SETUP.sql` | Regenerated locally from all 30 migrations |
| `dist/` | Rebuilt with `npm run build` |
| `PERFORMANCE-SPORTIVE-FINAL.zip` | Rebuilt after reports and corrections |
| `PERFORMANCE-SPORTIVE-FINAL.zip.sha256` | Regenerated |

Build result: 2,404 modules transformed, success. Only the pre-existing large-chunk warning remains.

---

## 9. Explicitly not changed

- No remote Supabase schema, data, RLS, grant or Edge Function.
- No GitHub push or pull request.
- No Cloudflare deployment.
- No secrets printed, copied into reports or committed.
- No historical migration content was rewritten; only standard header comments were prepended to the seven reconstructed files.
- The standalone top-level `SUPABASE_INSTALLATION/` package was **not** rewritten because its reconstructed migrations have not been replayed; the gap is documented in `ALL_DETECTED_ERRORS.md` (E07).

---

## 10. Changed-file summary

```
src/context/AppContext.jsx
src/lib/db.js
src/pages/MeasurementsPage.jsx
src/lib/supabase/dbAdapter.js
src/lib/export/datasets.js
supabase/migrations/0030_attendance_note.sql          (new)
supabase/migrations/20261130145606_0023_*.sql         (header only)
supabase/migrations/20261130150035_0024_*.sql         (header only)
supabase/migrations/20261130150637_0025_*.sql         (header only)
supabase/migrations/20261130150729_0026_*.sql         (header only)
supabase/migrations/20261130150832_0027_*.sql         (header only)
supabase/migrations/20261130151655_0028_*.sql         (header only)
supabase/migrations/20261130151746_0029_*.sql         (header only)
supabase/MASTER_SETUP.sql                              (regenerated)
scripts/build-supabase-package.mjs
supabase/tests/run-static-checks.mjs
tests/bmi-absences-audit-fixes.test.js
dist/*                                                  (rebuilt)
seven audit reports                                     (new)
```


## Independent repair update — 2026-12-01

This update supersedes any earlier statement in this file that conflicts with the current source package:
- Fixed HTML-escaped SQL comparison operators in migration 0023.
- Qualified the outer institution columns in migration 0029 creator RLS predicates.
- Renamed attendance-note migration 0030 to timestamp version `20261130151800` so Supabase CLI applies it after 0029.
- Added migration 0031 at timestamp `20261201120000` to enable Coach shared conversations without removing private notebook access.
- Updated frontend Coach permissions/navigation, regression tests, migration-order documentation and generated `MASTER_SETUP.sql`.
- This remains a local source repair. No migration has been executed against a real database.
