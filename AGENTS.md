# Agent instructions

Instructions for any AI coding agent (Claude, Copilot, Cursor …) working in this repository.
Read `docs/01_requirements.md` and `docs/03_design.md` before changing code.

## Scope

- Static personal website of Dias Assat in `src/`: `index.html` (8 sections), `404.html`, `.htaccess`, `assets/`.
- Languages: Kazakh (`kk`), Russian (`ru`), English (`en`) — all three are mandatory for every visible string.
- Out of scope: login/authentication, databases, server-side code, analytics, cookies, third-party scripts, fonts or CSS frameworks.
- Do **not** invent facts about Dias (awards, skills, projects, grades). Only use what is already in `content.js` or what Dias provides.

## Commands

```bash
python3 -m http.server 8000 --directory src   # serve locally
npm install && npx playwright install chromium # one-time, dev only
npm run check                                  # must end with "N/N passed"
npm run check:deployed                         # same checks against https://24b050478.freedev.app
```

Re-render diagrams after editing a `.mmd` file: `npx @mermaid-js/mermaid-cli -i docs/diagrams/X.mmd -o docs/diagrams/X.svg`.

## Conventions

- **Text never goes into HTML only.** Add a key to all three dictionaries in `src/assets/js/content.js` and reference it with `data-i18n="key"` (or `data-i18n-attr="alt:key"`). HTML keeps the English text as a no-JS fallback.
- Key names: `section.item` in lower camel case, e.g. `subj.os.name`, `form.err.email`.
- Required markers must not be renamed: `data-testid="lang-kk|lang-ru|lang-en|menu"`, `data-section="intro|education|subjects|activities|projects|plans|contact|privacy"`.
- HTML: semantic elements, one `h1`, every `section` has an `h2` linked with `aria-labelledby`; every image has translated alt text.
- CSS: plain CSS in `style.css`, mobile-first (one breakpoint, 1024 px), colours only through the CSS variables in `:root` (light and dark), respect `prefers-reduced-motion`.
- JS: vanilla ES5-compatible style inside an IIFE, `"use strict"`, no globals except `SITE_CONTENT` and `I18N`; wrap `localStorage` in `try/catch`.
- All URLs `https://`; external links get `target="_blank" rel="noopener noreferrer"` plus the hidden "(opens in a new tab)" text.
- After changing any file in `assets/css` or `assets/js`, bump `?v=X.Y` on its `<link>`/`<script>` in **both** `index.html` and `404.html` (cache busting, see D-04).
- The contact address `diasasat@gmail.com` appears in `index.html`, `main.js` (`CONTACT_EMAIL`) and `form.ok` in all three dictionaries; change all five together (review R-11).
- No inline scripts or styles (the Content-Security-Policy in `.htaccess` allows only `'self'`).
- Files are UTF-8; commit messages: `type(scope): summary` (`feat`, `fix`, `docs`, `test`, `refactor`, `evidence`).

## Acceptance criteria

A change is done only when:

1. `npm run check` passes with no failures (language parity, markers, 375 px, form, 404, contrast, no console errors).
2. The acceptance criteria AC-01 … AC-12 in `docs/requirements.csv` still hold; new behaviour gets a row in `docs/tests.csv`.
3. No `http://` assets, secrets, phone number, address, grades or documents are added (tests S-02, S-03).
4. Kazakh and Russian texts are read by Dias on the deployed site before release.


- Public repository: no secrets or private data.
- All hosting platforms, URLs and assets use HTTPS.
