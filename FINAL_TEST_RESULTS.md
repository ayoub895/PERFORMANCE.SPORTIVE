# Final Test Results — 2026-12-01

## Environment

- Project: `C:\Users\Admin\Documents\Default Project\PERFORMANCE-SPORTIVE-REPAIRED`
- Node: v26.13.0
- npm: 11.20.0
- Dependencies installed with `npm.cmd ci --prefer-offline` from `package-lock.json`.

## Results

| Command | Result | Details |
|---|---|---|
| `npm.cmd ci --prefer-offline` | PASS | 57 packages added, 58 audited, 0 vulnerabilities |
| `npm.cmd test` | PASS | 211 tests, 211 passed, 0 failed, 0 skipped |
| `npm.cmd run verify:static` | PASS | 49 checks, 49 passed, 0 failed, 0 skipped |
| `npm.cmd run test:supabase` | PASS | 295 checks, 295 passed, 0 failed |
| `npm.cmd run build` | PASS | Vite build completed, 2404 modules transformed, exit 0; non-blocking chunk-size warning |
| `npm.cmd run build:zip` | PASS | `PERFORMANCE-SPORTIVE-FINAL.zip`, 265 files, 10,742,916 bytes |
| `npm.cmd run verify:zip` | PASS | 10 checks, 10 passed, 0 failed |
| `npm.cmd run build:supabase-package` | PASS | Regenerated `MASTER_SETUP.sql` from 31 migrations |
| Browser dev server | PASS | `http://localhost:5173`, role navigation and console checks passed |
| Live Supabase SQL/RLS | NOT TESTED | No PostgreSQL/Supabase CLI available |

## Notes

- `npm test` includes domain, role, permission, invitation, export, PDF, UI regression and Supabase client tests.
- `verify:static` and `test:supabase` are static source checks; they do not execute SQL or connect to Supabase.
- `build` emits a warning that the main JavaScript chunk exceeds 500 kB. This is not a build failure.
- Supabase runtime validation remains pending because no local PostgreSQL/Supabase environment was available.
