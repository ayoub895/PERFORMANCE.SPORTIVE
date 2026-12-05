# BROWSER TEST RESULTS — REAL UI EXECUTION

**Date:** 2026-12-01  
**URL:** `http://localhost:5173`  
**Runtime:** Vite development server, local demo mode (`localStorage`)  
**Browser:** OpenCode in-app Chromium  
**Viewport:** main tab 607×537 CSS px; responsive checks via same-origin 390×844, 768×1024, 1024×768 and 1440×900 frames.

---

## 1. Browser baseline

| Check | Result |
|---|---|
| Application loads | PASS |
| Fresh browser with empty local storage | PASS after bootstrap fix |
| Login with seeded accounts | PASS |
| Reload keeps session | PASS |
| No console errors | PASS — 0 errors |
| Console warnings | 1 recurring warning: preloaded Cairo font not used at page load (used later for PDF/DOCX export) |
| Failed network requests | 0 of 100 captured requests |
| Horizontal overflow | None at 390, 768, 1024 or 1440 px |
| RTL Arabic | PASS |
| LTR French | PASS |
| LTR English | PASS |

---

## 2. Route sweep

The following routes were opened in sequence with the Director session, waiting for render between navigations:

`#/dashboard`, `#/students`, `#/attendance`, `#/sessions`, `#/tests`, `#/results`, `#/analysis`, `#/comparison`, `#/bulk`, `#/barme`, `#/hooper`, `#/measurements`, `#/reports`, `#/years`, `#/programs`, `#/audit`, `#/conversations`, `#/settings`.

**Result:** every route rendered an `<h1>`, no console error was raised, and no failed request occurred. Additional routes exercised separately: `#/student/:id`, `#/notebook`, `#/platformInvitations`, and the platform-owner dashboard.

---

## 3. Test scenarios and observed results

### 3.1 Startup, login and shell

| Scenario | Observed result |
|---|---|
| Open app with no local data | Initially crashed with `TypeError: Cannot read properties of null (reading 'users')`; fixed by `ensureSeeded()` + `readSession()` bootstrap |
| Log in as Director | Dashboard rendered with institution stats |
| Log in with wrong password | Stayed on login, error “تعذّر تسجيل الدخول حالياً…” |
| Log in after failure with correct password | Succeeded |
| Log out | Login screen returned |
| Switch AR → EN → FR → AR | `dir`/`lang` changed correctly; labels translated |
| Mobile menu | Opens drawer and scrim at 390/768 px; closes after navigation |
| Desktop menu | Sidebar fixed at 1024/1440 px; no menu button |

### 3.2 Students

| Scenario | Observed result |
|---|---|
| List students | 7 active students |
| Search `T999` | Filtered to the test student |
| Filter by section/gender | Results narrowed correctly |
| Create `T999` / “اختبار آلي” | Saved; visible in list |
| Edit name to “اختبار معدل آلي” | Saved; persisted after reload |
| Open student card | Detail page with results, BMI, attendance and rehab |
| Create `TDEL` | Saved; visible |
| Archive `TDEL` via delete button | Confirmation shown; status became `archived`; row disappeared; toast displayed |
| Reload | Archived student stayed hidden |

### 3.3 Attendance and rehabilitation

| Scenario | Observed result |
|---|---|
| Mark `T999` absent with `maladie` | Saved |
| Add note “ملاحظة اختبار” | Note initially dropped from storage — defect fixed |
| Reload attendance | Reason, note, status restored |
| Mark `T999` late | Default minutes 1; saved |
| Clear late minutes and save | Rejected with “دقائق التأخير يجب أن تكون رقماً صحيحاً أكبر من صفر”; stored value unchanged |
| Set late minutes to 10 and save | Saved; reload showed 10 and preserved note |
| Add absences on 2026-11-20…24 | Five consecutive absences stored |
| Dashboard rehab section | Marker appeared automatically with text “عاد التلميذ بعد خمس غيابات متتالية” and `2/2` countdown |
| Student card | Rehab alert and remaining sessions `2/2` shown |

### 3.4 BARÈME, tests and results

| Scenario | Observed result |
|---|---|
| Enter result with no active benchmark | Blocked with `no_barme`; no score invented |
| Fill 21×4 male benchmark levels | 84 inputs accepted |
| Save incomplete/invalid benchmark | Saved as inactive draft with warnings; not usable |
| Save complete benchmark | v3 created with 0 warnings |
| Activate v3 | v3 became active; v1/v2 retained |
| Enter hold raw 30 | Preview 15/20; saved with version 3 |
| Enter forearm raw 31 | Preview 15/20 (no interpolation); saved |
| Enter abs raw 40 | 20/20 saved |
| Enter navette level 20 | 20/20; speed 18 km/h / 5 m/s |
| Aggregates | Strength 16.67, navette 20, overall 18.33 |
| Student report | Four results with raw score, assigned score and “SUR20 v3 (male)” |
| Audit log | Result creation entries include full old/new payload |

### 3.5 Hooper and measurements

| Scenario | Observed result |
|---|---|
| Hooper all four values = 7 | Total 28; “حالة بدنية سيئة جداً” |
| Save Hooper | Record persisted; five-row history rendered |
| Hooper alert | Dashboard alert card for the student |
| Measurement 70 kg / 175 cm | BMI 22.86 saved |
| Same date 68 kg / 175 cm | Existing row updated; no duplicate |
| New date 2026-11-01 / 68 kg | Second row created |
| Latest/previous comparison | Initially showed the older row as “latest”; fixed to newest-first |
| Measurement chart | Chronological weight/height/BMI chart rendered |

### 3.6 Conversations and platform

| Scenario | Observed result |
|---|---|
| Create conversation “اختبار المحادثات” | Created with 3 members |
| Send message | Message rendered with “أنت”, date/time, unread state |
| Read storage | Conversation and message carry `institutionId=inst-main`; seeded ELITE message not shown |
| Platform Owner login | Platform dashboard with 2 institutions and 7 users |
| Enter MAIN institution | MAIN students only |
| Enter ELITE institution | ELITE students E001/E002 only; section “قسم أ” |
| manager2 login | ELITE dashboard, 2 students |
| coach2 login | ELITE students only; no add button, no Settings |
| Platform invitations | Page renders empty state and institution selector |
| Director notebook | Coach-only private notebook rendered with no institutional entries |

### 3.7 Reports and settings

| Scenario | Observed result |
|---|---|
| Individual report for T999 | Identity, results, BMI, attendance, Hooper history (empty for T999) |
| Report year selector | “2026-2027” available |
| Export control | Opens export UI |
| Settings as Director/Admin/Owner | Institution, sections, accounts and role explanations render |
| Admin years | No create/cancel actions |
| Director years | “إنشاء سنة” and “إلغاء الاختبار” actions present |

---

## 4. Responsive matrix

| Viewport | Sidebar | Menu button | Scroll width | Overflow |
|---|---|---|---|---|
| 390×844 | Off-canvas | Visible | 375 | None |
| 768×1024 | Off-canvas | Visible | 753 | None |
| 1024×768 | Fixed | Hidden | 1009 | None |
| 1440×900 | Fixed | Hidden | 1440 | None |

Mobile width was also checked in English, French and Arabic: no horizontal overflow in any language.

---

## 5. Console and network

- **Errors:** 0.
- **Warnings:** repeated Chromium warning that `/fonts/Cairo_400Regular.ttf` was preloaded but not used within a few seconds. The file is used by PDF/DOCX export code, not by the initial screen. This is a cosmetic optimization warning, not a runtime failure.
- **Network:** 100 captured requests; 0 with HTTP status ≥ 400.
- **Unhandled promise rejections / page crashes:** none observed after the startup fix.

---

## 6. Browser-test limitations

1. File downloads (PDF/XLSX/CSV) and XLSX import were not executed through the browser’s file pipeline.
2. Invitation acceptance, pending-member approval and the awaiting-approval page were not exercised.
3. Session create/edit/delete, year creation and program CRUD were not exercised; their screens rendered and their permission visibility was checked.
4. Live Supabase calls were not available, so browser tests used the local demo store.
5. Browser test data exists only in the browser profile’s `localStorage`, not in the delivered source or seed files.

---

## 7. Browser verdict

**PASS for the tested local scope.** The application is navigable, responsive, multilingual, role-aware and persistent in demo mode. The six corrected defects were re-tested after correction and now pass.
