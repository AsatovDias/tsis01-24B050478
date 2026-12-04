# Testing, security and quality

Traceability: every acceptance criterion AC-01 … AC-12 is mapped to at least one test in [`tests.csv`](tests.csv).

## Traceability table

| Requirement | Story | Acceptance criterion | Test(s) | Result |
| --- | --- | --- | --- | --- |
| FR-01 | US-01 | AC-01 Kazakh | T-01, T-15/T-16 | PASS (after D-01 fix) |
| FR-01 | US-01 | AC-02 Russian | T-02 | PASS |
| FR-01 | US-01 | AC-03 English | T-03 | PASS |
| FR-10 | US-01 | AC-04 Remembered language | T-04 | PASS |
| FR-03, NFR-02 | US-02 | AC-05 Education via navigation | T-05 | PASS |
| FR-06 | US-03 | AC-06 Project links | T-06 | PASS |
| FR-08, NFR-05 | US-04 | AC-07 Form validation | T-07 | PASS |
| FR-08 | US-04 | AC-08 Valid form | T-08 | PASS |
| NFR-01 | US-05 | AC-09 375 px, menu | T-09 | PASS |
| NFR-03 | US-06 | AC-10 Keyboard, alt, contrast | T-10 | PASS |
| FR-09, NFR-04 | US-07 | AC-11 Privacy statement | T-11 | PASS |
| FR-11 | US-08 | AC-12 404 page | T-12 | PASS |
| NFR-05 | — | Security scan | T-13 | PASS |
| — | — | Graceful failure (storage blocked) | T-14 | PASS |
| FR-01 | — | Translation parity | T-17 | PASS |

Tests on the **deployed** HTTPS site and **manual** tests are recorded below as they are performed (iteration 2).

## Automated checks

Script: [`tests/check-site.mjs`](../tests/check-site.mjs) (Playwright, real Chromium). It implements the rules from the submission guide (markers, `<html lang>`, sections, charset/viewport/title, alt text, 375 px) plus the acceptance criteria.

| Run | Target | Result | Output |
| --- | --- | --- | --- |
| 1 — first output, 4 Dec 2026 | `localhost`, commit `9ae82f0` | 31/31 passed | [`evidence/automated-checks-first-output.txt`](evidence/automated-checks-first-output.txt) |
| 2 — new regression test B-P-* on first output | `localhost`, first output | 31/34, **3 FAIL** (D-01) | [`evidence/regression-D01-before-fix.txt`](evidence/regression-D01-before-fix.txt) |
| 3 — after fix, 4 Dec 2026 | `localhost`, commit `671bb25` | 34/34 passed | [`evidence/automated-checks-local.txt`](evidence/automated-checks-local.txt) |

Groups of checks: `S-*` static source checks (translation parity, no `http://`, no secrets) · `B-*` desktop browser checks · `B-L-*` language switching · `B-P-*` portrait shape · `M-*` mobile 375 px · `D-01` desktop navigation · `E-*` error handling (404, blocked storage) · `A-01` colour contrast · `C-01` no console errors.

Screenshots made by the script: `evidence/desktop-{kk,ru,en}.png`, `evidence/mobile-{kk,ru,en}.png`, `evidence/mobile-menu-open.png`, `evidence/404-ru.png`.

## Manual user testing

To be done with at least one other person on the deployed site (iteration 2). Planned script for the tester (no help from me while they test):

1. Open the site on your phone. Switch to Kazakh, then Russian, then English.
2. Find where Dias studied before KBTU.
3. Open one of his projects.
4. Send him a message through the form (try an empty form first).
5. Find out whether the site collects any of your data.
6. Tell me anything that was confusing, slow or looked broken.

Results (tester, device, what happened, defects) will be recorded here.

## Defects and corrections

| ID | Found by | Description | Fix | Verified by |
| --- | --- | --- | --- | --- |
| D-01 | Visual review of the automated screenshots of the first output | On desktop the portrait was squashed into an oval. The `<picture>` element (the real flex item) shrank next to the long role line: 43 px (kk), 50 px (ru), 64 px (en) wide instead of 160 px. The script did not catch it because it had no shape check. | `flex: 0 0 160px` on `.intro picture` (commit `671bb25`) | New regression test B-P-* fails on the old code and passes on the fix (T-15 → T-16) |

## HTTPS, input validation, secrets, authentication, failure handling, backup

| Area | Measure | Evidence |
| --- | --- | --- |
| HTTPS | Site served only via the HTTPS InfinityFree subdomain; `.htaccess` redirects HTTP → HTTPS (checks `X-Forwarded-Proto` because InfinityFree terminates TLS at a proxy); every asset and link is `https://` or relative | T-06, T-13; deployed check pending |
| Security headers | `Content-Security-Policy` (`'self'` only, `frame-ancestors 'none'`), `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy` — inside `<IfModule mod_headers.c>` so the site never fails if the module is missing | `src/.htaccess` |
| Input validation | Name ≥ 2 chars, email pattern, message ≥ 10 chars; `maxlength` on all fields; values are only URL-encoded into a `mailto:` link and never inserted into the page as HTML (no XSS path); errors shown with `aria-invalid` + live region | T-07, T-08 |
| Secrets | None exist: no API keys, no backend, no login. Hosting/GitHub passwords are never stored in files; `.gitignore` excludes `.env`; secret scan in tests | T-13 (S-03) |
| Authentication | Not implemented (no private content). `has_auth: false` | `submission.json` |
| Graceful failure | English HTML works without JavaScript; missing translation falls back to English; blocked `localStorage` handled; custom 404 page; `Options -Indexes` | T-12, T-14 |
| Privacy | No cookies, analytics or external requests; photo EXIF removed | `02_content_privacy.md` |
| Backup | Public GitHub repository with full history; release tagged `v1.0`; local clone on my laptop | `06_deployment.md` |
