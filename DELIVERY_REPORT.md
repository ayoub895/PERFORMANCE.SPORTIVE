# PERFORMANCE SPORTIVE — Delivery Report

## Final ZIP
- Name: `PERFORMANCE-SPORTIVE-FINAL.zip`
- Size: 10,697,362 bytes
- Entries: 256
- SHA-256: see PERFORMANCE-SPORTIVE-FINAL.zip.sha256 (sidecar)
- Sidecar: `PERFORMANCE-SPORTIVE-FINAL.zip.sha256`

## Supabase installation package
- Folder: `SUPABASE_INSTALLATION/` (standalone copy of `supabase/`)
- Includes `MASTER_SETUP.sql`, migrations 0001..0022, patches, functions, docs, tests, config.

## Build
- Command: `npm run build`
- Result: success (2404 modules transformed; chunk size warning only).

## Tests
- `npm test`: 209 passed, 0 failed.
- `npm run verify:static`: 49/49.
- `npm run test:supabase`: 264/264.
- `npm run verify:zip`: 10/10.

## Local run procedure
1. `npm install`
2. Copy `.env.example` to `.env` and set `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`.
3. `npm run dev` (Vite dev server, host 0.0.0.0).
4. Production: `npm run build` then `npm run preview`.

## Deployment procedure (later)
1. Create empty Supabase project; apply `SUPABASE_INSTALLATION/` migrations/`MASTER_SETUP.sql`.
2. Expose `app` schema; create Platform Owner Auth identity.
3. Deploy Edge Functions from `supabase/functions/`.
4. Configure Cloudflare/hosting with built `dist/`.
5. Set environment variables from `.env.production` template (publishable keys only).

## Verification artifacts
- `NEW_ZIP_VERIFICATION.json`
- `COHERENCE_REPORT.md`
- `FINAL_TECHNICAL_REPORT.md`
