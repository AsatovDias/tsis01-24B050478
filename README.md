# TSIS #01 personal website

A trilingual (Kazakh / Russian / English) personal website, built through a documented vibe-coding workflow for the KBTU Software Engineering course.

## Student

| | |
| --- | --- |
| Name | Dias Assat |
| Student ID | 24B050478 |
| Group | Tue, 13 - 16 |
| Programme | Computer Systems and Software, 3rd year, KBTU |
| Vibe-coding platform | Claude (claude.ai), model Claude Opus 5.5 |

## Links

- Website: <https://24b050478.freedev.app>
- Repository: <https://github.com/AsatovDias/tsis01-24B050478>
- Release: tag `v1.0`

## Scope

One main page with eight sections (intro, education, subjects, activities, projects, plans, contact, privacy) and a 404 page, all in kk / ru / en, responsive from 320 px, hosted on InfinityFree over HTTPS. No login, no database, no cookies from the site's own code, no third-party scripts.
Full requirements: [`docs/01_requirements.md`](docs/01_requirements.md) · design: [`docs/03_design.md`](docs/03_design.md).

## How to run

The site is plain static files — no build step and no runtime dependencies.

```bash
# 1. Serve the site locally
python3 -m http.server 8000 --directory src
#    open http://localhost:8000  (try ?lang=kk / ?lang=ru / ?lang=en)

# 2. Run the automated browser checks (needs Node.js 18+)
npm install                 # installs Playwright (dev only)
npx playwright install chromium
npm run check               # local site  → docs/evidence/automated-checks-local.txt
npm run check:deployed      # hosted site → docs/evidence/automated-checks-deployed.txt
```

Deploy: upload the **contents** of `src/` (including the hidden `.htaccess`) into `htdocs/` on InfinityFree with the File Manager or FTP. Steps: [`docs/06_deployment.md`](docs/06_deployment.md).

## Repository map

```
README.md            this file
AGENTS.md            instructions for AI coding agents (scope, commands, conventions, acceptance criteria)
LICENSES.md          source, owner and licence of every asset and tool
submission.json      submission metadata
package.json         dev-only scripts for the checks
src/                 website exactly as uploaded to htdocs/
  index.html, 404.html, .htaccess
  assets/css/style.css
  assets/js/content.js   all texts in kk/ru/en
  assets/js/i18n.js      language switching
  assets/js/main.js      menu, animation, contact form
  assets/img/            portrait, favicon
tools/build-submission.mjs  builds submission/01_Report.pdf and 03_AI_Evidence.pdf from docs/ and ai/ (npm run build:submission)
tests/check-site.mjs Playwright checks (markers, languages, 375 px, form, 404, contrast …)
docs/
  01_requirements.md … 08_checkpoints.md
  requirements.csv, tests.csv
  diagrams/          Mermaid sources (.mmd), wireframes (.svg) and rendered images
  evidence/          initial prompt, first output, screenshots, check results
ai/                  exchange-01.md … exchange-NN.md (real AI exchanges)
submission/          01_Report.pdf, 02_Source.txt, 03_AI_Evidence.pdf, 04_Demo.txt, 05_presentation.pptx
```

> This repository is public. Never commit passwords, tokens, test logins or private data.
> Every hosting platform and public URL used in this project must work over HTTPS.

> In submission.json, `group` must be exactly one of: `Tue, 13 - 16`, `Tue, 16 - 19`, `Thu, 14 - 17`.
