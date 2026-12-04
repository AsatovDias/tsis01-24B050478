# Deployment and launch

## Hosting platforms (all must use HTTPS)

| Platform | Use | URL | HTTPS |
| --- | --- | --- | --- |
| InfinityFree (free plan) | Website hosting, free subdomain | https://24b050478.freedev.app | yes — platform-wide certificate for free subdomains |
| GitHub | Public source repository | https://github.com/AsatovDias/tsis01-24B050478 | yes |
| Claude (claude.ai) | Vibe-coding platform | https://claude.ai | yes |

No host, domain or subscription was bought.

## Deployment steps

What was actually done on 4 December 2026:

1. InfinityFree → **Hosting Accounts → Create Account** → plan **InfinityFree ($0)** → free subdomain `24b050478` + extension `freedev.app` → availability checked → account created (hosting username kept private, not in this repository).
2. **SSL Certificates → New SSL Certificate** for `24b050478.freedev.app`: InfinityFree answered that free subdomains no longer support custom certificates and are **automatically protected by a system-wide certificate**. No separate certificate was needed; HTTPS works out of the box.
3. **File Manager → `htdocs/`**: deleted the two placeholders (`index2.html`, `files for your website should be uploaded here!`), then **Upload & Unzip** of an archive of `src/` into `htdocs/` (≈ 23:15). Result: `assets/`, `.htaccess`, `404.html`, `index.html` — the same structure as `src/`.
4. Opened `https://24b050478.freedev.app` in Chrome (≈ 23:26): the site loaded over HTTPS and switched to Russian ([`evidence/deployed-ru-desktop.png`](evidence/deployed-ru-desktop.png)).

## Public URL

https://24b050478.freedev.app (live since 4 December 2026, ≈ 23:26 UTC+5).

## Release tag

`v1.0` — created after the deployed-site checks pass. Full SHA: recorded in the submission form and in `submission/04_Demo.txt`.

## Launch date

4 December 2026 — first public deployment. The final release `v1.0` is tagged after iteration 2.

## Screenshots

Local screenshots (pre-launch): `evidence/desktop-*.png`, `evidence/mobile-*.png`.
Hosted site: [`evidence/deployed-ru-desktop.png`](evidence/deployed-ru-desktop.png) (first load, Russian, desktop), [`evidence/deployed-kk-desktop.jpg`](evidence/deployed-kk-desktop.jpg) (Kazakh), [`evidence/deployed-404-kk.jpg`](evidence/deployed-404-kk.jpg) (404 page). More hosted-site screenshots are added with the prefix `deployed-`.

## Checks on hosted site

Done on 4 Dec 2026 in a real browser on the public HTTPS URL: all three languages, navigation anchors, all assets (HTTPS, 200), headers, HTTP→HTTPS redirect, form validation, 404 page. Results and the two defects found (D-02 cookie statement, D-03 `?i=1` in URL) are in [`04_testing.md`](04_testing.md#checks-on-the-deployed-site) and `tests.csv` T-18 … T-27. Mobile check on a real phone: pending (manual test).

## Hosting limitations

- InfinityFree shows a JavaScript security check on the first visit and sets a technical cookie (`__test`). **Observed:** a non-JavaScript fetch tool (the AI agent's web fetcher) could not retrieve the site at all on 4 Dec 2026; real browsers work. After the check InfinityFree redirects to `/?i=1`, which is why the first URL looked like `/?i=1&lang=ru`.
- Free subdomains use InfinityFree's shared system-wide certificate; a custom certificate cannot be installed.
- "Members Area is unreachable" banner was shown in the InfinityFree dashboard on 4 Dec 2026 (temporary platform incident); account creation still worked.
- New domains may take up to 72 hours to resolve everywhere because of DNS caching (here it worked within ~10 minutes).
- The free plan has daily hit limits and occasional downtime; there is no SLA.
- `mail()` is disabled on the free plan — one reason the contact form uses `mailto:`.
- Changes to `.htaccess` headers depend on InfinityFree's Apache modules; headers are wrapped in `<IfModule>` so the site keeps working if a module is unavailable.
