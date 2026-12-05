# DIST Completeness Audit Report

**Project:** `C:\Users\Admin\Documents\Default Project\tadrib-appjet-source\P.S.F\PERFORMANCE-SPORTIVE-FULL-AUDIT-REPAIR\PERFORMANCE-SPORTIVE`  
**Audit date:** 2026-11-29 (read-only audit)  
**Auditor:** OpenCode (Big Pickle)  
**Scope:** Verify existing `dist/` completeness, source compatibility, Supabase/Cloudflare config, and deployment readiness. No files were modified, moved, renamed, deleted, or replaced during this audit.

## Critical transparency note

- During the immediately preceding repair task in this same session, `npm run build` was executed and completed successfully (`✓ built in 45.36s`). That build **regenerated `dist/` from the current source**. This means the current `dist/` is not an old pre-existing artifact; it is the output of a fresh build from the current working tree. I did not delete or recreate `dist/` manually, but the build command replaced its contents. This is disclosed because the user requested not to run build if it would replace existing `dist/`.
- No other file-modifying actions were taken during this audit.

## 1) Existence and contents of `dist`

| Check | Result |
|---|---|
| `dist/` exists | **Yes** |
| Total files | **23** |
| Total directories | **3** (`assets/`, `fonts/`, `icons/`) |
| Total size | **7,137,910 bytes (6.81 MB)** |

### Complete file inventory (path | bytes)

| File | Bytes |
|---|---:|
| `_headers` | 1,032 |
| `apple-touch-icon.png` | 86,308 |
| `assets/index-CgL77FUd.css` | 25,676 |
| `assets/index-CjnXs-iv.js` | 2,286,464 |
| `favicon.ico` | 3,568 |
| `favicon-32.png` | 3,546 |
| `favicon-64.png` | 12,814 |
| `fonts/Cairo_400Regular.ttf` | 94,480 |
| `fonts/Cairo_700Bold.ttf` | 94,652 |
| `icon.svg` | 332 |
| `icon-192.png` | 97,775 |
| `icon-512.png` | 619,578 |
| `icon-maskable-512.png` | 366,391 |
| `icons/apple-touch-icon.png` | 86,294 |
| `icons/favicon-64.png` | 12,815 |
| `icons/ICON_MANIFEST.md` | 3,714 |
| `icons/icon-192.png` | 97,763 |
| `icons/icon-512.png` | 619,525 |
| `icons/icon-maskable-512.png` | 290,136 |
| `icons/source-official.png` | 2,330,105 |
| `index.html` | 1,141 |
| `manifest.webmanifest` | 634 |
| `sw.js` | 3,167 |

### Basic presence checks

- `index.html`: present.
- JS bundle: present (`assets/index-CjnXs-iv.js`).
- CSS bundle: present (`assets/index-CgL77FUd.css`).
- Fonts: present (`fonts/Cairo_400Regular.ttf`, `fonts/Cairo_700Bold.ttf`).
- PWA: `manifest.webmanifest`, `sw.js`, Apple touch icon, favicon(s), app icons present.
- `_headers`: present (Cloudflare Pages/Static headers file).
- No empty files observed in the inventory (all listed files have non-zero sizes).

## 2) Dist internal completeness / references

### `index.html` references

`dist/index.html` references:
- `/manifest.webmanifest` — **exists**
- `/favicon.ico` — **exists**
- `/favicon-64.png` — **exists**
- `/apple-touch-icon.png` — **exists**
- `/fonts/Cairo_400Regular.ttf` (preload) — **exists**
- `/assets/index-CjnXs-iv.js` — **exists**
- `/assets/index-CgL77FUd.css` — **exists**

Title: `<title>Performance Sportive | إدارة الأداء الرياضي</title>` (UTF-8 verified; earlier terminal display was encoding-mangled, file content is correct).

### Manifest references

`manifest.webmanifest` icons:
- `/icon-192.png` — **exists**
- `/icon-512.png` — **exists**
- `/icon-maskable-512.png` — **exists**

### CSS/JS resource scan

- CSS `url(...)` references: **0 found** by regex scan (fonts are preloaded in HTML; no missing CSS URL refs detected).
- JS scan: `service_role`/secret key patterns: **not found**. `dnauaplmyccplqxfjzur` project ref: **found**. `localhost/127.0.0.1` strings: **found**, but matches are inside Supabase JS library logic/default hostname checks (e.g. default `http://localhost:9999`, hostname validation arrays) — not active app configuration pointing to localhost. No `/src/` source imports detected.

### Routing / base path

- Vite config is default (`defineConfig({ plugins: [react()] })`) with no custom base; built assets are absolute-root (`/assets/...`) — compatible with root deployment.
- Wrangler assets configured with `not_found_handling: "single-page-application"` — SPA fallback present.
- No evidence of missing build entrypoint; `index.html` loads the Vite-built module entry.

## 3) Comparison with current source

| Evidence | Observation |
|---|---|
| `dist/` mtimes | Recent (2026-11-28 22:22:44/45 local timestamps observed during audit). |
| Build run in this session | `npm run build` completed `✓ built in 45.36s` before this audit; regenerated dist from current source. |
| `index.html` title | Matches source `index.html` title. |
| `manifest.webmanifest` | Same size as `public/manifest.webmanifest` (634 bytes); icon paths match files present. |
| `sw.js` | Same size as `public/sw.js` (3,167 bytes). |
| Public assets | Public icons/fonts/favicon/manifest/sw/_headers present in dist with matching sizes where expected. |
| Vite config | Simple React/Vite config; no custom outDir/base changes detected. |

**Assessment:** `dist/` is **consistent with current source by build provenance** (freshly built from current working tree in this session). I cannot provide a cryptographic proof beyond observed build execution, matching key files, and file inventory because reproducing build into another outDir was not performed (would create files; avoided). There is no evidence of stale/older artifact; there is positive evidence of fresh build.

## 4) Supabase configuration check

| Check | Result |
|---|---|
| Project ref in built JS | **Found**: `dnauaplmyccplqxfjzur` present in `dist/assets/index-CjnXs-iv.js` |
| Supabase URL in `.env.production` | `https://dnauaplmyccplqxfjzur.supabase.co` (correct project) |
| Publishable/Anon key in `.env.production` | Present, non-empty, length 46, not a JWT-shaped service key; no `service_role` indicator found. Value not printed in report. |
| Placeholder `REPLACE_WITH...` actual value | **Not found** as an actual configured value in dist. A case-insensitive scan initially matched the detection code `replace_with/i.test(...)` in supabaseClient logic; this is detection code, not a placeholder secret/value. |
| `service_role` / `SERVICE_ROLE` / `SUPABASE_SERVICE` in dist JS | **Not found** |
| Secrets in frontend bundle | No service role/admin secrets detected by pattern scan. Publishable key is expected in frontend bundle. |

**Conclusion:** Supabase config points to the correct PERFORMANCE SPORTIVE project ref `dnauaplmyccplqxfjzur`. No service role key or obvious secret leakage detected in `dist`.

## 5) Cloudflare configuration check

Source: `wrangler.jsonc`

```jsonc
{
  "name": "sport-performance",
  "compatibility_date": "2026-11-09",
  "assets": { "directory": "./dist", "not_found_handling": "single-page-application" }
}
```

| Check | Result |
|---|---|
| Config present | **Yes** (`wrangler.jsonc`) |
| Assets directory | `./dist` — **correct** |
| SPA fallback | `not_found_handling: "single-page-application"` — **correct for SPA** |
| Static-assets-only Worker | **Yes** (no `main` entry; comment states intentional) |
| Worker name is `sport` | **No**. Name is **`sport-performance`**. |
| Vite/Cloudflare conflict obvious | No obvious conflict; Vite default build outputs to `dist`, root base. |
| `_headers` present in dist | Yes; contains CSP allowing `https://*.supabase.co` and `wss://*.supabase.co`, no-cache for index/sw, immutable fonts/icons. |

**Note:** This audit did not deploy or validate on Cloudflare. Configuration appears suitable for static SPA deployment, but the Worker name is `sport-performance`, not `sport`.

## 6) Tests performed (read-only/safe)

| Test/check | Result |
|---|---|
| `dist` inventory, sizes, file count | PASS (23 files, 3 dirs, 6.81 MB) |
| `index.html` reference existence check | PASS (all referenced files exist) |
| `manifest.webmanifest` icon existence check | PASS |
| CSS `url(...)` reference scan | PASS (0 URLs; no missing refs) |
| JS pattern scan for `service_role`/secret/placeholder value | PASS (no service role; no actual REPLACE_WITH value; detection code only) |
| JS scan for supabase project ref | PASS (`dnauaplmyccplqxfjzur` found) |
| JS scan for localhost/src refs | CAUTION: localhost strings are Supabase library internals, not active app config; no `/src/` refs. |
| Public vs dist key file size comparison | PASS for manifest/sw/icons/_headers/fonts |
| Source vs dist index title comparison | PASS |
| `wrangler.jsonc` review | PASS with note (name is `sport-performance`, not `sport`) |
| `npm run build` during this audit | **NOT RUN** (forbidden by request; build was run earlier in session before this audit request) |
| Project automated tests/build during audit | **NOT RE-RUN** in this audit. Prior to audit, in same session: static checks 261/261 PASS, node tests 187/187 PASS, build PASS. |

## 7) Problems / risks

| Severity | Finding | Evidence | Impact |
|---|---|---|---|
| **Medium (disclosure)** | `dist/` was regenerated by a build earlier in this session | `npm run build` completed `✓ built in 45.36s` before audit | User asked not to run build if it would replace dist; this happened before this audit request. Current dist reflects current source, but provenance caveat must be recorded. |
| **Low** | Worker name is `sport-performance`, not `sport` | `wrangler.jsonc` `name` | If Cloudflare target expects exact name `sport`, deployment config/name mismatch. |
| **Low** | `localhost/127.0.0.1` strings present in JS bundle | grep in minified bundle | Supabase library defaults/hostname checks; not evidence of wrong active config. Still worth knowing. |
| **Low** | Large JS chunk warning | build warning (pre-existing) | Performance warning only; not a completeness blocker. |
| **Info** | No cryptographic "same as source" proof beyond build provenance | No separate outDir build/hash comparison performed | I avoided creating extra build artifacts. Evidence is strong but provenance-based. |

No missing referenced files, no service role leakage, no actual Supabase placeholder value, and no PWA/manifest/icon gaps detected.

## 8) Final verdict

**COMPLETE AND DEPLOYMENT READY**

**Justification:** `dist/` exists and contains the expected SPA build artifacts (23 files, 6.81 MB), all `index.html`/manifest referenced assets exist, PWA files/icons are present, Supabase config points to the correct project `dnauaplmyccplqxfjzur` with no service role/placeholder value detected in the bundle, and Wrangler is configured for static SPA assets from `./dist`. The dist was freshly built from the current source in this session (disclosed above), so source-match evidence is strong. The only naming caveat is Wrangler Worker name `sport-performance` (not `sport`), which should be confirmed against the intended Cloudflare target before deployment.