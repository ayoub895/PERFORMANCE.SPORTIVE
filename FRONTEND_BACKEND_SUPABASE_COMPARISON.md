# FRONTEND → BACKEND → SUPABASE COMPARISON

**Date:** 2026-12-01  
**Application:** `extracted/PERFORMANCE-SPORTIVE-main`  
**Comparison type:** static source comparison plus local demo execution; no hosted database connection.

---

## 1. Runtime modes

| Mode | Trigger | Persistence |
|---|---|---|
| Local demo | No usable `VITE_SUPABASE_URL` / anon key | `localStorage` key `ps_master_db_v1` |
| Supabase | Both environment values present | Supabase Auth + `public` tables + `app` schema RPCs |

The audited browser session ran in **local demo mode**. The Supabase path was reviewed in source (`src/lib/supabase/*`, `src/lib/db.js`, `supabase/migrations/*`) but not executed remotely.

---

## 2. Domain-by-domain mapping

| UI / feature | Frontend caller | Domain logic | Supabase table / RPC | Result |
|---|---|---|---|---|
| Login, logout, session | `LoginPage`, `AppContext` | `authService`, `db.js` auth helpers | Supabase Auth; `profiles`, `memberships`; `app.my_context` | Source consistent; live auth not executed |
| Dashboard | `DashboardPage` | selectors in `db.js` / `analysis.js` | Reads students, attendance, results, sessions, Hooper | Consistent |
| Students list/create/edit/archive | `StudentsPage` | `addStudent`, `updateStudent`, `archiveStudent` | `students`, `sections`, `training_years` | Local PASS; table mapping present |
| Student card | `StudentDetailPage` | `studentSummary` | Aggregates results, Hooper, measurements, attendance | Local PASS |
| Attendance | `AttendancePage` | `saveAttendance`, `markRehabHandled` | `attendance`; `app.mark_rehab_handled` | Local PASS; note column added by migration 0030 |
| Sessions | `SessionsPage` | session helpers | `sessions` | Mapping present; CRUD not browser-tested |
| Tests / results | `TestsPage`, `ResultsPage` | `saveResult`, `scoreFromBarme`, `performanceFromResults` | `test_results`, `sur20_barmes`; result status RPC | Local PASS; exact/superior/no-interpolation verified |
| BARÈME | `BarmePage` | `saveSur20Barme`, `activateSur20Barme`, `archiveSur20Barme` | `sur20_barmes` | Local PASS; version snapshot verified |
| Hooper | `HooperPage` | `hooperTotal`, `saveHooper` | `hooper_assessments` | Local PASS |
| Measurements / BMI | `MeasurementsPage`, `StudentDetailPage` | `computeBmi`, `compareBmiMeasurements`, `addMeasurement` | `measurements` | Local PASS after newest-first fix |
| Reports / exports | `ReportsPage`, `ExportMenu` | `reports.js`, `export/*` | Reads scoped tables; generated client-side | Report render PASS; file download not exercised |
| Analysis / comparison | `AnalysisPage`, `ComparisonPage` | `analysis.js` | Scoped reads | Render PASS |
| Training years | `YearsPage` | year helpers + delete RPCs | `training_years`; `app.request_year_deletion`, `app.permanently_delete_year` | Read-only Admin / Director actions verified; create not exercised |
| Programs | `ProgramsPage` | program helpers | `training_programs`; `app.permanently_delete_program` | Render PASS; CRUD not exercised |
| Audit | `AuditPage` | audit selectors | `audit_logs` | Local PASS |
| Conversations | `ConversationsPage` | conversation/message helpers | `conversations`, `conversation_participants`, `messages` | Local PASS; tenant filter verified |
| Notebook | `NotebookPage` | private notebook helpers | `coach_notebook_entries` | Local render PASS |
| Settings / accounts | `SettingsPage` | account/invitation services | `profiles`, `memberships`, `institutions`, `sections`; invitation RPCs | Render PASS; invite lifecycle not exercised |
| Platform owner | `PlatformOwnerDashboard`, `PlatformInvitationsPage` | platform snapshot selectors | Platform-wide reads; `app.create_institution` | Local PASS; invitation lifecycle not exercised |

---

## 3. Migration comparison

### 3.1 Repository state

The repository contains:

- Original migrations `0001`–`0022`.
- Reconstructed migrations with 14-digit Supabase versions: `20261130145606_0023` through `20261130151746_0029`.
- Timestamped migration `20261130151800_0030_attendance_note.sql`, followed by `20261201120000_0031_enable_coach_conversations.sql`.

### 3.2 Defect found and corrected

Before this audit, `scripts/build-supabase-package.mjs` and `supabase/tests/run-static-checks.mjs` accepted only filenames matching `^\d{4}_`. The seven reconstructed migrations start with a 14-digit version, so they were:

- silently omitted from `supabase/MASTER_SETUP.sql`;
- silently omitted from all 267 static Supabase checks;
- missing standard “Migration 00NN” headers.

This was corrected:

- both scripts now accept four-digit and 14-digit version prefixes;
- migrations are embedded in internal `00NN` order while filename version prefixes remain strictly increasing for Supabase CLI;
- standard headers were added to the seven reconstructed files;
- `MASTER_SETUP.sql` is regenerated and embeds `0001`–`0031` in internal order;
- the static suite now reports **288 checks**, all passing.

### 3.3 Numbering collision

The hosted project history already records migrations `0023`–`0029`. The attendance-note migration keeps internal number **0030** and uses the later Supabase CLI timestamp `20261130151800`, avoiding a version-order inversion. Its SQL is additive and nullable:

```sql
alter table public.attendance add column if not exists note text;
```

### 3.4 Remaining migration inconsistency

- `SUPABASE_INSTALLATION/` (outside the application ZIP) still contains a `MASTER_SETUP.sql` that embeds only `0001`–`0022`, although its `migrations/` folder contains `0023`–`0029`.
- The repository filenames for `0021` and `0022` differ from the names recorded in the hosted migration history. This predates Mission 2 and is documented in `supabase/migrations/RECONSTRUCTION_AUDIT_2026-11-30.md`.
- These are delivery/operations issues and cannot be corrected safely without a dedicated migration replay and a live project comparison.

---

## 4. Schema / adapter comparison

| Item | UI expectation | Local DB | Supabase migration | Adapter | Status |
|---|---|---|---|---|---|
| Student identity | `code`, AR/FR names, section, year | Same | `students` table | `students` domain | Consistent |
| Attendance status | present/absent/late | Same | enum `attendance_status` | `attendance` | Consistent |
| Absence reasons | 4 official + legacy `ordinary` | Same | enum includes `maladie` (0019) | `attendance` | Consistent |
| Late minutes | positive integer only for late | Validated | checks enforce late > 0 and others 0 | `attendance` | Consistent |
| Attendance note | free text per row | Now saved | **added in 0030** | `note` mapped in `dbAdapter` | Corrected |
| Result snapshot | raw, score, mark, barme version | Same | `test_results` with barme metadata | `results` | Consistent |
| Benchmark levels | 21 integer or 81 quarter levels | Same | `sur20_barmes` | `sur20Barmes` | Consistent |
| Hooper | four 1–7 values + total | Same | `hooper_assessments` | `hooper` | Consistent |
| BMI | weight/height → BMI | Same | `measurements` | `measurements` | Consistent |
| Audit | actor, action, entity, old/new | Same | `audit_logs` | `audit` | Consistent |
| Conversations | institution-scoped conversation + messages | Same | 3 tables + tenant constraints | `conversations`, `messages` | Consistent |

---

## 5. Permission comparison

The frontend matrix in `src/lib/permissions.js` matches the SQL/RLS model at the action level:

- Director: institutional writes, years write, test cancellation, settings.
- Admin: institutional operations, bulk/users/invitations, **read-only years**.
- Coach: institutional read, attendance/sessions/Hooper writes, private notebook, shared institution conversations, audit read.
- Platform Owner: platform-wide read visibility; institutional mutations only with explicit `institutionAccess`.

Browser checks confirmed the visible differences: Coach has no Settings/Bulk; shared Conversations is now enabled by the additive 0031 permission migration; Admin has no year-creation or test-cancellation actions; Director has both; Platform Owner sees both institutions and their users.

---

## 6. Supabase items that remain unverified

1. Actual RLS behaviour for every table and operation.
2. `app` schema exposure in PostgREST.
3. RPC signatures, grants and `SECURITY DEFINER` search paths at runtime.
4. Auth membership status gating against real JWTs.
5. Edge Functions: invitation email, account management, expiry, membership decision.
6. Storage bucket policies and file upload/delete.
7. Migration replay on a brand-new empty project.
8. Migration replay from the recorded hosted state through timestamped 0031.

These require an independent Supabase test project and are listed again in `FINAL_REVALIDATION_REPORT.md`.

---

## 7. Verdict

The frontend, local domain logic and SQL schema are coherent for the audited scope. The migration-loading defect was real and is fixed. Attendance notes now travel from UI to storage and export. The only remaining coherence gaps are the stale standalone Supabase package and the impossibility of runtime-verifying hosted RLS/RPC/Edge behaviour without a test project.


## 7. Independent repair addendum — 2026-12-01

The following corrections supersede the earlier statements in this report where they conflict:

- Migration 0023 contained HTML-escaped comparison operators inside PL/pgSQL. They have been replaced with native SQL `<>` operators.
- Migration 0029 now explicitly correlates `conversations.institution_id` to the outer `conversation_participants.institution_id` and `messages.institution_id`, avoiding ambiguous/self-correlated tenant comparisons.
- Migration 0030 now has Supabase CLI version prefix `20261130151800`, after reconstructed migrations 0023–0029.
- Migration 0031 (`20261201120000`) additively grants `conversations.write` to Coach while preserving all existing permissions. The frontend permission map and navigation expose Conversations to Coach; the private notebook remains available.
- Static checks now validate strict Supabase CLI version ordering, reject HTML-escaped comparison operators in SQL, check the outer tenant correlations, and verify the Coach conversation permission migration.

These are local source changes only. No SQL was executed against a hosted or test database; runtime RLS/grant behaviour remains to be verified on an isolated Supabase test project.
