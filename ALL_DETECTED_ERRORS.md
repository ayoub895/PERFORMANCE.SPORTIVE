# ALL DETECTED ERRORS

**Date:** 2026-12-01  
**Scope:** functional, data, permissions and delivery audit of PERFORMANCE SPORTIVE  
**Status key:** FIXED = corrected locally and re-tested; OPEN = confirmed but not safely correctable in this mission; INFO = observed behaviour, not a failure.

---

## Summary

| Metric | Count |
|---|---:|
| Findings detected | 12 |
| Corrected locally | 6 |
| Open technical findings | 6 |
| Critical severity | 0 |
| High severity | 3 |
| Medium severity | 4 |
| Low / informational | 5 |
| Separate verification gaps | 4 |

---

## E01 — Fresh local-demo browser crashed on login

- **Severity:** HIGH
- **Area:** startup / local demo bootstrap
- **Symptom:** Opening the app in a fresh browser profile and attempting login raised `TypeError: Cannot read properties of null (reading 'users')`. The app rendered the login screen but had no database object.
- **Root cause:** `AppContext` read the local database/session during bootstrap without ensuring the demo seed existed first.
- **Correction:** Added `ensureSeeded()` and `readSession()` bootstrap sequencing in `src/context/AppContext.jsx`.
- **Retest:** Fresh profile → login → dashboard → reload; no error.
- **Status:** **FIXED**

---

## E02 — Attendance notes were collected but never persisted

- **Severity:** HIGH
- **Area:** attendance / data loss
- **Symptom:** The attendance grid accepted a note per student, but after save and reload the note was gone. The stored record had no `note` field.
- **Root cause:** `saveAttendance` ignored `rec.note`; the domain record did not include it; the Supabase adapter did not map it; the `attendance` table had no note column.
- **Correction:**
  - save a trimmed, 2,000-character-limited note in `src/lib/db.js`;
  - map `note` in `src/lib/supabase/dbAdapter.js`;
  - add nullable column in migration `0030_attendance_note.sql`;
  - include the note in attendance export.
- **Retest:** Note saved, survived reload, displayed in the row, and appeared in the export dataset.
- **Status:** **FIXED**

---

## E03 — “Latest measurement” was the oldest measurement

- **Severity:** HIGH
- **Area:** measurements / BMI / student card / reports
- **Symptom:** After adding a newer measurement, the Measurements page still treated the oldest row as “latest”. The comparison “latest vs previous” was reversed, and the latest BMI on the student card/list could be wrong.
- **Root cause:** `studentSummary` sorted measurements ascending by date, while all consumers assumed index 0 was the latest. The Measurements table compensated by reversing the whole list, which hid the ordering error on that screen but not in comparisons, cards or reports.
- **Correction:**
  - sort measurements newest-first in `studentSummary`;
  - remove the now-unnecessary `.reverse()` in `MeasurementsPage`.
- **Retest:** 2026-12-01 vs 2026-11-01 → 2026-12-01 shown as latest with the correct previous row; chart remained chronological; unit test asserts newest-first.
- **Status:** **FIXED**

---

## E04 — Migrations 0023–0029 were silently excluded from bootstrap and static checks

- **Severity:** HIGH
- **Area:** Supabase delivery / build tooling
- **Symptom:** `supabase/MASTER_SETUP.sql` embedded only migrations `0001`–`0022`, although the repository contained `0023`–`0029` with 14-digit Supabase version prefixes. The static Supabase suite also skipped them, so 24 checks were never executed.
- **Root cause:** `scripts/build-supabase-package.mjs` and `supabase/tests/run-static-checks.mjs` filtered filenames with `/^\d{4}_/`. Reconstructed files start with a 14-digit version (`20261130145606_0023_...`).
- **Correction:**
  - accept both `NNNN_` and 14-digit `_NNNN_` prefixes;
  - sort by the internal migration number, not the filename prefix;
  - add missing “Migration 00NN” headers to the seven reconstructed files;
  - update the MASTER_SETUP marker parser;
  - regenerate `MASTER_SETUP.sql` with all 30 migrations;
  - refine the dynamic-policy static check so the 0027 catalog-rebuild template is not treated as a literal public grant.
- **Retest:** `MASTER_SETUP.sql` contains `0001`–`0030` in order. `npm run test:supabase` now runs **288 checks, 288 passed**.
- **Status:** **FIXED**

---

## E05 — Attendance notes were absent from exports

- **Severity:** MEDIUM
- **Area:** reports / export
- **Symptom:** Even after notes were saved, the attendance export definition had no note column.
- **Correction:** Added a `note` column and row value in `src/lib/export/datasets.js`.
- **Retest:** Export dataset test path includes `common.note`; no regression in existing export tests.
- **Status:** **FIXED**

---

## E06 — New attendance-note migration would collide with hosted migration 0023

- **Severity:** MEDIUM
- **Area:** migration numbering / deployment
- **Symptom:** The first local draft was named `0023_attendance_note.sql`, but the hosted project already records a different migration 0023 (`conversation tenant integrity`).
- **Correction:** Renamed to `0030_attendance_note.sql`, after the hosted 0029 sequence.
- **Retest:** `MASTER_SETUP.sql` order is `0001…0022, 0023…0029, 0030`; static checks pass.
- **Status:** **FIXED**

---

## E07 — Standalone `SUPABASE_INSTALLATION` package is stale

- **Severity:** MEDIUM
- **Area:** delivery / Supabase installation package
- **Symptom:** The top-level `SUPABASE_INSTALLATION/MASTER_SETUP.sql` embeds only `0001`–`0022` even though its `migrations/` folder contains `0023`–`0029`. Its README still describes `0001..0022`. It also lacks migration `0030`.
- **Impact:** A fresh install that follows the standalone README would miss tenant-integrity constraints, function-grant hardening, foreign-key indexes, RLS initPlan optimization and conversation creator fixes.
- **Why not corrected:** The reconstructed `0023`–`0029` files have not been replayed against a clean PostgreSQL/Supabase project. Embedding them and declaring the package verified would overstate confidence. This requires a dedicated migration replay.
- **Recommended action:** regenerate the standalone `MASTER_SETUP.sql` from all 30 migrations in a test project, then update its README/DELIVERY_REPORT counts.
- **Status:** **OPEN**

---

## E08 — Pre-existing 0021/0022 filename mismatch with hosted history

- **Severity:** MEDIUM
- **Area:** migration history
- **Symptom:** Repository filenames do not match the names recorded by the hosted project:
  - hosted `0021_preserve_invitation_expiry_and_owner_program_scope` vs repository `20261129004440_0021_preserve_invitation_expiry_and_owner_program_scope.sql`;
  - hosted `0022_remove_supervisor_use_platform_owner` vs repository `20261129122336_0022_remove_supervisor_use_platform_owner.sql`.
- **Impact:** A migration-history comparison or fresh replay may report drift. Content may be equivalent, but the names differ.
- **Why not corrected:** Renaming historical migrations changes the delivery record and can break migration tracking. It requires a deliberate reconciliation decision.
- **Status:** **OPEN**

---

## E09 — Console warning: preloaded Cairo font unused at load

- **Severity:** LOW
- **Area:** performance / console hygiene
- **Symptom:** Chromium repeatedly warned that `/fonts/Cairo_400Regular.ttf` was preloaded but not used within a few seconds.
- **Analysis:** The font is not used by the initial UI (`styles.css` uses system fonts) but **is** fetched by PDF/DOCX export code. The preload is therefore not a missing asset; it is an optimization mismatch.
- **Recommendation:** either remove the `<link rel="preload">` from `index.html` or load it only when an export is requested.
- **Status:** **OPEN** (cosmetic, no functional impact)

---

## E10 — Mojibake / replacement characters in some source strings and documents

- **Severity:** LOW
- **Area:** encoding / text quality
- **Symptom:** Some strings display `��` in source files and legacy reports (for example labels around BARÈME and a few Arabic comments). The running UI showed correct Arabic in the tested screens; the corruption is in source/document text.
- **Impact:** Documentation and some non-rendered strings look damaged; risk of exposing mojibake in future edits.
- **Why not corrected:** A broad encoding rewrite is risky and outside the functional audit. It should be handled file-by-file with encoding checks.
- **Status:** **OPEN**

---

## E11 — Demo seed has no active male BARÈME version

- **Severity:** INFO
- **Area:** demo data
- **Symptom:** On first use, the Tests page correctly blocked result entry with `no_barme` because the seeded male version was archived.
- **Analysis:** This is a valid guard, not a logic defect. It demonstrates that the app never invents a score. A reviewer must create and activate a version before entering results.
- **Recommendation:** optionally seed one active version for demo convenience, clearly labelled as demo data.
- **Status:** **OPEN / INFO**

---

## E12 — Invalid login message is generic

- **Severity:** LOW
- **Area:** authentication UX
- **Symptom:** A wrong password produced “تعذّر تسجيل الدخول حالياً. يرجى المحاولة مرة أخرى.” rather than “invalid credentials”.
- **Analysis:** The generic message avoids account enumeration and is security-friendly, but it can confuse users or make support think the service is down.
- **Recommendation:** keep the generic public message but add a non-enumerating hint such as “check your email and password” if product policy allows.
- **Status:** **OPEN / INFO**

---

## Verification gaps (not product defects)

| ID | Gap | Why it matters |
|---|---|---|
| V01 | No live Supabase test project | RLS, grants, RPCs, JWT membership gating and Edge Functions are not runtime-proven |
| V02 | No browser file download/upload exercise | PDF/XLSX/CSV exports and XLSX import could fail at the browser boundary |
| V03 | No automated browser E2E suite | Regression protection for UI flows is manual only |
| V04 | Invitation acceptance / awaiting approval not exercised | The pending-member path and email token flow are unproven end-to-end |

---

## Final error verdict

- All **HIGH** findings were corrected and re-tested.
- No open functional failure remains in the tested local scope.
- The remaining open items are delivery reconciliation, encoding/console hygiene, demo-data convenience and environmental verification.


## Independent repair update — 2026-12-01

This update supersedes any earlier statement in this file that conflicts with the current source package:
- Fixed HTML-escaped SQL comparison operators in migration 0023.
- Qualified the outer institution columns in migration 0029 creator RLS predicates.
- Renamed attendance-note migration 0030 to timestamp version `20261130151800` so Supabase CLI applies it after 0029.
- Added migration 0031 at timestamp `20261201120000` to enable Coach shared conversations without removing private notebook access.
- Updated frontend Coach permissions/navigation, regression tests, migration-order documentation and generated `MASTER_SETUP.sql`.
- This remains a local source repair. No migration has been executed against a real database.
