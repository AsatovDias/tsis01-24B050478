# Testing, security and quality

Traceability: every acceptance criterion AC-01 … AC-12 is mapped to at least one test in [`tests.csv`](tests.csv).

## Traceability table

| Requirement | Story | Acceptance criterion | Test(s) | Result |
| --- | --- | --- | --- | --- |
| FR-01 | US-01 | AC-01 Kazakh | T-01, T-15/T-16, T-18 | PASS (after D-01 fix) |
| FR-01 | US-01 | AC-02 Russian | T-02 | PASS |
| FR-01 | US-01 | AC-03 English | T-03 | PASS |
| FR-10 | US-01 | AC-04 Remembered language | T-04, T-19, T-27, T-28 | PASS; D-03 fixed and verified on hosting (T-32) |
| FR-03, NFR-02 | US-02 | AC-05 Education via navigation | T-05, T-20 | PASS |
| FR-06 | US-03 | AC-06 Project links | T-06, T-21 | PASS |
| FR-08, NFR-05 | US-04 | AC-07 Form validation | T-07, T-22 | PASS |
| FR-08 | US-04 | AC-08 Valid form | T-08 | PASS |
| NFR-01 | US-05 | AC-09 375 px, menu | T-09 | PASS |
| NFR-03 | US-06 | AC-10 Keyboard, alt, contrast | T-10 | PASS |
| FR-09, NFR-04 | US-07 | AC-11 Privacy statement | T-11, T-26, T-29 | D-02 found on hosted site, fixed, verified on hosting (T-32) |
| FR-11 | US-08 | AC-12 404 page | T-12, T-23 | PASS |
| NFR-05 | — | Security scan, HTTPS redirect, headers | T-13, T-24, T-25 | PASS |
| — | — | Graceful failure (storage blocked) | T-14 | PASS |
| FR-01 | — | Translation parity | T-17 | PASS |

Tests T-18 … T-27, T-30 … T-33 and T-36 were run on the **deployed** HTTPS site; the manual test with another person is T-37, and the hosted site was checked on my own phone in T-38. In total **38 tests** (T-01 … T-38) are recorded in `tests.csv`.

## Automated checks

Script: [`tests/check-site.mjs`](../tests/check-site.mjs) (Playwright, real Chromium). It implements the rules from the submission guide (markers, `<html lang>`, sections, charset/viewport/title, alt text, 375 px) plus the acceptance criteria.

| Run | Target | Result | Output |
| --- | --- | --- | --- |
| 1 — first output, 4 Dec 2026 | `localhost`, commit `9ae82f0` | 31/31 passed | [`evidence/automated-checks-first-output.txt`](evidence/automated-checks-first-output.txt) |
| 2 — new regression test B-P-* on first output | `localhost`, first output | 31/34, **3 FAIL** (D-01) | [`evidence/regression-D01-before-fix.txt`](evidence/regression-D01-before-fix.txt) |
| 3 — after D-01 fix, 4 Dec 2026 | `localhost`, commit `671bb25` | 34/34 passed | (superseded by run 5) |
| 4 — new test B-16 on the code before the D-03 fix | `localhost` | 35/36, **1 FAIL** (D-03) | [`evidence/regression-D03-before-fix.txt`](evidence/regression-D03-before-fix.txt) |
| 5 — after D-02/D-03/D-04 fixes, 4–5 Dec 2026 | `localhost` | 37/37 passed | (superseded by run 6) |
| 6 — after refactoring, 5 Dec 2026 | `localhost` | 37/37 passed; screenshots compared pixel by pixel | [`evidence/refactor-pixel-diff.txt`](evidence/refactor-pixel-diff.txt) |
| 7 — after agentic-review fixes, 5 Dec 2026 | `localhost` | 39/39 passed (new A-02, D-02) | [`evidence/automated-checks-local.txt`](evidence/automated-checks-local.txt) |

Groups of checks: `S-*` static source checks (translation parity, no `http://`, no secrets) · `B-*` desktop browser checks · `B-L-*` language switching · `B-P-*` portrait shape · `M-*` mobile 375 px · `D-01` desktop navigation · `E-*` error handling (404, blocked storage) · `A-01` colour contrast · `C-01` no console errors.

Screenshots made by the script: `evidence/desktop-{kk,ru,en}.png`, `evidence/mobile-{kk,ru,en}.png`, `evidence/mobile-menu-open.png`, `evidence/404-ru.png`.

## Checks on the deployed site

Run on 4 Dec 2026, ≈ 23:36–23:44 (UTC+5), on `https://24b050478.freedev.app` in Dias's own Chrome (Windows), driven by the AI agent through the Claude in Chrome extension (see `ai/exchange-03.md`). The checks ran as JavaScript in the real page, so they also covered InfinityFree's own security check and proxy.

| Check | Result |
| --- | --- |
| Page served over HTTPS, `UTF-8`, viewport meta, meaningful `<title>` | PASS |
| `http://` → `https://` redirect | PASS |
| 8/8 `data-section`, 4/4 `data-testid` markers | PASS |
| KK / RU / EN: 0 untranslated nodes, `<html lang>`, title and photo `alt` change, portrait stays 160×160 | PASS (T-18) |
| Language remembered when opening `/` again | PASS (T-19) |
| Resources: `style.css`, `content.js`, `i18n.js`, `main.js`, `dias-assat.webp` — all HTTPS, all 200, nothing insecure | PASS (T-25) |
| Headers: CSP, X-Content-Type-Options, Referrer-Policy, X-Frame-Options, Permissions-Policy present (`.htaccess` works on InfinityFree); **no HSTS** | PASS, HSTS noted for review |
| 5 external links: https, new tab, `noopener` | PASS (T-21) |
| Form: empty → 3 errors; errors re-translated to KK; invalid email rejected | PASS (T-22) |
| Unknown URL → HTTP 404 + our trilingual 404 page in the remembered language | PASS (T-23) |
| Privacy text vs reality: a `__test` cookie exists | **FAIL → D-02** |
| Address bar after first visit `/?i=1&lang=ru` | **FAIL → D-03** |

Not done in this run, and why:

- **Valid form submission** on the hosted site was not triggered by the agent, because it would open the email app on Dias's computer. It is covered locally by B-15 and is part of the manual test below.
- **Mobile 375 px on the hosted site:** the agent tried to resize the browser window to 375×812, but the window stayed 1521 px wide (it was maximised), so the result was not valid and is not counted. Mobile is checked locally by M-* (375 px, all languages) and will be checked on a real phone in the manual test.

## Manual user testing

To be done with at least one other person on the deployed site (iteration 2). Planned script for the tester (no help from me while they test):

1. Open the site on your phone. Switch to Kazakh, then Russian, then English.
2. Find where Dias studied before KBTU.
3. Open one of his projects.
4. Send him a message through the form (try an empty form first).
5. Find out whether the site collects any of your data.
6. Tell me anything that was confusing, slow or looked broken.

### Result — 5 December 2026, ≈ 00:30

| Tester | Device / browser | Steps done by the tester | What happened | Defects |
| --- | --- | --- | --- | --- |
| A friend (not a course participant; name not published) | Own laptop, Windows, Chrome | 1. switched KK → RU → EN; 3. opened a project on GitHub | Everything worked; the friend liked the site and had no remarks | none reported |

Not covered by this manual test (stated honestly): steps 2, 4, 5 and 6 were not done separately by the tester, and the test was on a laptop, not a phone. Mobile behaviour is covered by the automated 375 px checks (M-kk, M-ru, M-en, M-02, M-03) and, on the hosted site, by my own check on a real phone (vivo V21e, Android, Chrome; T-38, [`evidence/deployed-mobile-kk-vivo.jpg`](evidence/deployed-mobile-kk-vivo.jpg)). The form is covered by B-12 … B-15 locally and T-22 on the hosted site.

## Defects and corrections

| ID | Found by | Description | Fix | Verified by |
| --- | --- | --- | --- | --- |
| D-01 | Visual review of the automated screenshots of the first output | On desktop the portrait was squashed into an oval. The `<picture>` element (the real flex item) shrank next to the long role line: 43 px (kk), 50 px (ru), 64 px (en) wide instead of 160 px. The script did not catch it because it had no shape check. | `flex: 0 0 160px` on `.intro picture` (commit `671bb25`) | New regression test B-P-* fails on the old code and passes on the fix (T-15 → T-16) |
| D-02 | Deployed-site check T-26 | The privacy section says the site uses **no cookies**, but on the hosted site a `__test` cookie exists. It is set by InfinityFree's anti-bot check, not by our code, yet the statement is inaccurate for visitors (a false claim). | `privacy.p1` rewritten in kk/ru/en: "My code sets no cookies … InfinityFree adds one technical cookie for its anti-bot check"; NFR-04 reworded the same way | Static regression check S-04 (T-29); deployed retest first failed because of caching (T-30 → D-04), then passed (T-32) |
| D-03 | Deployed-site check T-27 | After InfinityFree's check the first URL is `/?i=1`; `i18n.js` keeps all existing parameters, so the shareable URL becomes `/?i=1&lang=ru`. | `i18n.js` deletes the `i` parameter before writing `?lang=` | Regression test B-16 fails on the old code (`?i=1&lang=kk`, [`evidence/regression-D03-before-fix.txt`](evidence/regression-D03-before-fix.txt)) and passes on the fix (T-28); deployed: PASS after D-04 (T-32) |
| D-04 | Deployed retest T-30, T-31 | Updates did not reach returning visitors. (1) `.htaccess` told browsers to cache CSS/JS for 7 days, so Chrome kept the old `content.js`/`i18n.js` after the D-02/D-03 fix was uploaded. (2) InfinityFree itself sends `Cache-Control: max-age=2592000` (30 days) for HTML, so even the new `index.html` with versioned links was not fetched. A defect introduced by my own caching rule and made worse by the host. | (1) CSS/JS links carry `?v=1.1`; AGENTS.md rule to bump it; static check S-05. (2) `.htaccess`: `Cache-Control: no-cache` and no `Expires` for `*.html` | After reload with revalidated HTML: all assets `@v1.1`, D-02/D-03 fixed on hosted site (T-32). Header for HTML re-checked after uploading the new `.htaccess` (T-33) |
| D-05 | Extra width check while applying review R-02 | The 7th nav link made the Russian header 923 px wide at the 860 px breakpoint → horizontal scroll between 860 and ~1000 px. Introduced by an accepted review suggestion. | Inline-nav breakpoint moved to 1024 px; docs and wireframe updated | New check D-02 at 1024 px in kk/ru/en (T-35) |

## HTTPS, input validation, secrets, authentication, failure handling, backup

| Area | Measure | Evidence |
| --- | --- | --- |
| HTTPS | Site served only via the HTTPS InfinityFree subdomain; `.htaccess` redirects HTTP → HTTPS (checks `X-Forwarded-Proto` because InfinityFree terminates TLS at a proxy); every asset and link is `https://` or relative | T-06, T-13; deployed check pending |
| Security headers | `Content-Security-Policy` (`'self'` only, `frame-ancestors 'none'`), `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy` — inside `<IfModule mod_headers.c>` so the site never fails if the module is missing | `src/.htaccess` |
| Input validation | Name ≥ 2 chars, email pattern, message ≥ 10 chars; `maxlength` on all fields; values are only URL-encoded into a `mailto:` link and never inserted into the page as HTML (no XSS path); errors shown with `aria-invalid` + live region | T-07, T-08 |
| Secrets | None exist: no API keys, no backend, no login. Hosting/GitHub passwords are never stored in files; `.gitignore` excludes `.env`; secret scan in tests | T-13 (S-03) |
| Authentication | Not implemented (no private content). `has_auth: false` | `submission.json` |
| Graceful failure | English HTML works without JavaScript; missing translation falls back to English; blocked `localStorage` handled; custom 404 page; `Options -Indexes` | T-12, T-14 |
| Privacy | No cookies from our code (host's `__test` cookie disclosed after D-02), no analytics or external requests; photo EXIF removed | `02_content_privacy.md` |
| Backup | Public GitHub repository with full history; release tagged `v1.0`; local clone on my laptop | `06_deployment.md` |
