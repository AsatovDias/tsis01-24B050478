# Deployment and launch

## Hosting platforms (all must use HTTPS)

| Platform | Use | URL | HTTPS |
| --- | --- | --- | --- |
| InfinityFree (free plan) | Website hosting, free subdomain | https://24b050478.freedev.app | to be confirmed after upload |
| GitHub | Public source repository | https://github.com/AsatovDias/tsis01-24B050478 | yes |
| Claude (claude.ai) | Vibe-coding platform | https://claude.ai | yes |

No host, domain or subscription was bought.

## Deployment steps

1. Create a free InfinityFree account → **Create Account** → choose a free subdomain `24b050478` on `freedev.app`.
2. In **SSL Certificates**, request the free certificate for the subdomain and wait until it is issued and installed (needed for HTTPS).
3. **Manage → File Manager → `htdocs/`**: delete the default `index2.html` placeholder, then upload the **contents** of `src/`: `index.html`, `404.html`, `.htaccess` and the whole `assets/` folder (keep the folder structure).
4. Open `https://24b050478.freedev.app` and run the hosted-site checks below.

## Public URL

https://24b050478.freedev.app — to be confirmed after deployment.

## Release tag

`v1.0` — created after the deployed-site checks pass. Full SHA: recorded in the submission form and in `submission/04_Demo.txt`.

## Launch date

To be filled in at launch (planned: 5–6 December 2026).

## Screenshots

Local screenshots (pre-launch): `evidence/desktop-*.png`, `evidence/mobile-*.png`.
Hosted-site screenshots will be added to `evidence/` (prefix `deployed-`).

## Checks on hosted site

To be recorded after deployment: every language, every navigation path, all assets, the form and the mobile layout on the public HTTPS URL, plus `npm run check:deployed`.

## Hosting limitations

- InfinityFree shows a JavaScript security check on the first visit and sets a technical cookie (`__test`); some automated tools without JavaScript may see that page instead of the site.
- The free plan has daily hit limits and occasional downtime; there is no SLA.
- `mail()` is disabled on the free plan — one reason the contact form uses `mailto:`.
- Changes to `.htaccess` headers depend on InfinityFree's Apache modules; headers are wrapped in `<IfModule>` so the site keeps working if a module is unavailable.
