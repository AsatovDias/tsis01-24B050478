---
id: 6
date: 2026-12-05
tool: Claude (claude.ai) — main session + a separate review subagent (general-purpose)
model: Claude Opus 5.5 (claude-opus-5-5) for both
stage: review
---
## Prompt summary

Run a separate agent to review the code against the requirements, security, accessibility and maintainability; then verify the findings and apply the justified ones.

## Exact prompt

```text
Запусти отдельного агента, пусть проверит код по требованиям, безопасности, доступности и поддерживаемости.
```

Prompt the main session gave to the review agent (exact):

```text
You are an independent code reviewer. You did NOT write this code. Review a small static personal website against its requirements, security, accessibility and maintainability. Do NOT modify any files — read only. Report findings; the author will verify each one.

Repository: /home/claude/tsis01-24B050478
Context (read these first):
- docs/01_requirements.md and docs/requirements.csv — FR-01..FR-11, NFR-01..NFR-08, acceptance criteria AC-01..AC-12
- docs/03_design.md — architecture and design decisions
- AGENTS.md — conventions (e.g. all text in content.js for kk/ru/en, ?v= asset versioning, no inline scripts/styles, CSP 'self' only)
- Submission-guide rules the site must satisfy: buttons data-testid="lang-kk|lang-ru|lang-en" on every main page (mobile menu button data-testid="menu"); switching language changes <html lang>; data-section blocks intro, education, subjects, activities, projects, plans, contact, privacy; meta charset utf-8, viewport, meaningful <title>; every image has alt; no horizontal scroll at 375 px; HTTPS only, no http:// assets.

Code to review (repository map):
- src/index.html, src/404.html — pages
- src/.htaccess — Apache config on InfinityFree free hosting (HTTPS redirect, ErrorDocument, security headers, caching)
- src/assets/js/content.js — kk/ru/en dictionaries
- src/assets/js/i18n.js — language detection/switching, localStorage, history.replaceState
- src/assets/js/main.js — mobile menu, reveal animation, contact form validation (mailto:)
- src/assets/css/style.css — styles, light/dark via prefers-color-scheme
- tests/check-site.mjs — Playwright checks (you may read it; do not need to run it)
Constraints: free static hosting (no server code, PHP mail() unavailable), no frameworks, no third-party requests, deadline-limited student project.

Review dimensions:
1. Requirements: anything in FR/NFR/AC or the submission rules not met or only partly met.
2. Security: XSS paths, header/CSP gaps, HTTPS, external links, data leakage, .htaccess issues.
3. Accessibility: WCAG 2.1 AA issues — focus, contrast (compute it where colours are hard-coded, especially in dark mode), ARIA correctness, keyboard, landmarks, reduced motion, language attributes.
4. Maintainability: duplication, naming, coupling, dead code, documentation mismatches, anything that would make future edits error-prone.

Output format — a numbered list of findings, at most 12, most important first. For each:
- ID (F-01, F-02 ...), dimension, severity (high/medium/low)
- file and line(s)
- what is wrong and why it matters (concrete, verifiable — quote the code)
- suggested fix (specific)
Only report things you actually verified in the code. Do not pad the list; if something is fine, do not report it. End with one short paragraph on what is done well.
```

## Complete response

### Review agent's report (complete; findings text as returned, merged into one quote block; 10 tool calls, ≈ 2 min 15 s)

> Read-only review — no files modified. I read the docs, both pages, `.htaccess`, all three JS files, the CSS and `tests/check-site.mjs`, computed contrast with a WCAG luminance script and verified dictionary key parity with node (all 3 languages have identical key sets; every `data-i18n` / `data-i18n-attr` / title key used in both pages exists in `content.js`).
>
> **F-01 — Accessibility — high** — `src/assets/css/style.css` lines 117–126 (`.skip-link { … background: var(--accent); color: #fff; }`) with line 31 (dark `--accent: #8cb8e3`). In dark mode the skip link is white on `#8cb8e3` = **2.08:1** (light mode is 8.66:1). This fails WCAG 1.4.3 for the first element a keyboard user reaches (AC-10), and violates AGENTS.md "colours only through the CSS variables". Test A-01 does not catch it because it never checks this pair. Fix: `color: var(--on-accent);` (dark gives `#0d1117` on `#8cb8e3` = 9.08:1); add the skip-link pair to A-01.
>
> **F-02 — Accessibility — medium** — `style.css` lines 511–520 (`.field input, .field textarea { … border: 1px solid var(--line); }`) and line 173 (lang/menu buttons `border: 1px solid var(--line)`). The border is the only visible boundary of the inputs and unpressed buttons: light `#e2e6eb` on `#fff` (input bg) = 1.25:1, on `#f5f7fa` (form surface) = 1.17:1; dark `#2b323a` on `#111418` = 1.42:1. WCAG 1.4.11 requires ≥ 3:1 for UI-component boundaries; low-vision users cannot see where the form fields are. Fix: introduce `--control-border` (e.g. `#8a939e` light, `#6b7480` dark — both ≥ 3:1 against bg and surface) for inputs, textarea, `.lang-switch button`, `.menu-toggle`; keep `--line` for decorative dividers.
>
> **F-03 — Requirements — medium** — `src/index.html` lines 27–36 (nav has 6 links: education … contact). NFR-02 says "every section is reachable from the navigation in one click", but there is no nav link to `#privacy` (intro is only reachable via the brand link `#top`). `docs/03_design.md` ("the six links (Education … Contact)") documents a design that contradicts NFR-02. The privacy statement is AC-11 / FR-09 content and is only reachable by scrolling past the form. Fix: add `<li><a href="#privacy" data-i18n="nav.privacy">Privacy</a></li>` plus `nav.privacy` in all three dictionaries (optionally "About" → `#top`); update the design doc and B-07.
>
> **F-04 — Security — medium** — `src/.htaccess` lines 18–24 (`mod_headers` block). No `Strict-Transport-Security` header is sent; your own `docs/04_testing.md` line 56 records "**no HSTS** … noted for review". Without it, a visitor's first `http://` request (typed URL, old link) can be intercepted before the 301 redirect, which weakens NFR-05 "HTTPS only". Also, all headers sit inside `<IfModule>`, so if `mod_headers` were missing, the CSP would silently disappear with no test noticing. Fix: `Header always set Strict-Transport-Security "max-age=31536000"` (do not add `includeSubDomains`/`preload` — `freedev.app` is a shared parent domain); add a deployed check that fails if the CSP/HSTS response headers are absent; optionally a `<meta http-equiv="Content-Security-Policy">` fallback (`frame-ancestors` is ignored in meta, the rest works).
>
> **F-05 — Maintainability / test coverage — medium** — `tests/check-site.mjs` lines 268–283 (A-01). Colour hex values are re-typed by hand (`["dark accent", "#8cb8e3", "#111418"]`, …) instead of being read from `style.css`; if a colour changes in CSS but not here, A-01 still passes. The hand-picked list also omits the pairs that actually fail (F-01, F-02) and dark `--error`/`--ok` on surface, tag colours. So "contrast PASS" is only as good as the list someone remembered to write. Fix: parse the two `:root` blocks of `style.css` (regex `--name: #hex`) and compute pairs from variable names, or use Playwright with `colorScheme: 'dark'` and `getComputedStyle` on the real elements (skip link focused, `.button`, `.tag`, `.field-error`, `.form-status`); add a separate ≥ 3:1 check for control borders.
>
> **F-06 — Maintainability — low** — the email address is hard-coded in 5 places: `src/index.html` line 170, `src/assets/js/main.js` line 8 (`var CONTACT_EMAIL = "diasasat@gmail.com";`), and `src/assets/js/content.js` lines 88, 185, 282 (inside every `form.ok` string). Changing it means editing 3 files and 5 places and bumping `?v=` in both pages; missing one makes the form send to a different address than the one shown. Fix: read the address in `main.js` from `document.querySelector('.contact-links a[href^="mailto:"]').href`, and write `form.ok` with a `{email}` placeholder substituted in `setMessage`.
>
> **F-07 — Maintainability — low** — `src/assets/js/i18n.js` lines 55–60 (`t()`): `return fallback[key] !== undefined ? fallback[key] : "";`. If a key is mistyped in HTML or missing from `en`, `translateTexts()` sets `textContent = ""`, which wipes the English fallback text that HTML is meant to keep (AGENTS.md: "HTML keeps the English text as a no-JS fallback") and the element silently disappears, with no warning. The design doc (Language switching, point 6: "falls back to English instead of showing nothing") is only half true. Fix: return `null` when not found; in `translateTexts`/`translateAttributes` skip the assignment on `null` and `console.warn` the key (C-01 would then catch it if promoted to error).
>
> **F-08 — Accessibility — low** — `src/index.html` lines 39–41 and `src/404.html` lines 19–21 (`<button … lang="kk" …>KK</button>`). The buttons' accessible names are "KK" / "RU" / "EN"; with `lang="kk"` screen readers spell them in a Kazakh voice ("K K"), and a language-switch user does not hear the language name. Fix: `aria-label="Қазақша"`, `aria-label="Русский"`, `aria-label="English"` (names do not change with UI language, so no dictionary keys needed) — or a visually hidden full name inside each button. `data-testid` values stay unchanged.
>
> **F-09 — Accessibility — low** — `src/index.html` lines 20–42 with `style.css` line 191 (`.menu-toggle { … order: 3; }`). On mobile the visual order in the header is brand → language buttons → Menu, but DOM/Tab order is brand → Menu → nav → language buttons, so focus jumps from the left edge to the rightmost control and back (WCAG 2.4.3 / 1.3.2 focus-order mismatch). Fix: move the `lang-switch` div before the `menu-toggle` button in the DOM and drop `order: 3` (keep `nav` right after the toggle so the dropdown still follows it in Tab order).
>
> **F-10 — Requirements / privacy behaviour — low** — `src/assets/js/i18n.js` lines 43–53 (`detect()`) and line 113 (`storage.set(current)` inside `apply()`). `apply()` persists on every load, including the initial one when the language was only auto-detected or came from a link. Because `?lang=` has priority over storage, opening any shared `?lang=en` link permanently overwrites a visitor's saved choice of `ru` — FR-10 "language choice is remembered" becomes "last URL visited is remembered", and every visit writes `localStorage` even if the visitor never touched the switcher. Fix: call `storage.set()` only from the click handler (user choice); keep `apply()` render-only.
>
> **F-11 — Test coverage — low** — `tests/check-site.mjs` lines 246–249 (E-01: `page.goto(\`${BASE}/404.html\`)` and `r.status() === 200`). AC-12 is "Given a URL that does not exist", but the test opens `404.html` directly and expects 200; it never checks that `ErrorDocument 404 /404.html` works, that the response is a real 404, or that the absolute `/assets/...` paths load from a nested missing URL. Fix: in `check:deployed`, request `${BASE}/no/such/page`, expect status 404, an `h1` equal to `nf.heading` after clicking RU, and no failed asset requests (skip locally, since `python -m http.server` serves its own 404).
>
> **What is done well.** Language switching is safe: only `textContent`/`setAttribute`, a whitelist on `?lang=`, `localStorage` wrapped in try/catch, so there is no XSS path anywhere. Dictionary key parity is exact across all three languages. The CSP is strict (`'self'` only) and the pages comply with it (no inline scripts or styles). Every external link has `rel="noopener noreferrer"` and translated "(opens in a new tab)" text. `mailto:` parameters are properly `encodeURIComponent`-encoded. The form uses real labels, `aria-invalid`, `aria-describedby`, focus on the first invalid field, and re-translates errors on language change. Reduced motion is honoured in both CSS and JS. The no-JS English fallback, the explicit `?v=` cache-busting rule and the documented defect history (D-01…D-04) make the project easy to maintain and to assess.

### Main session: verification and changes

1. Re-computed the contrast with the WCAG formula. F-01 confirmed (2.08:1 → 9.08:1). F-02 confirmed (1.17–1.42:1), but the suggested light border `#8a939e` on the form surface is only 2.90:1, so `#7d8691` was chosen (3.69 / 3.44:1). Dark `#6b7480` was kept (3.90 / 3.50:1).
2. Applied F-01, F-02 (corrected), F-03, F-04, F-08, F-10. F-09 was applied in a corrected form: DOM order brand → nav → languages → Menu, plus focus moves into the opened menu. The literal suggestion would have broken the desktop order. F-05 was applied in a corrected form: the missing colour pairs were added and a new 3:1 border check A-02 was created, instead of a CSS parser.
3. Rejected F-07, F-11 and F-06 with reasons (see `docs/05_ai_review.md`). For R-11 a maintenance note was added to AGENTS.md.
4. Asset version bumped to `?v=1.3`.
5. Ran the checks and an extra script at 860/1024 px and on the 375 px Tab order. The extra script found **D-05**: the Russian header was 923 px wide at 860 px after adding the 7th link. The inline-nav breakpoint moved to 1024 px, new check D-02 was added, and the design doc, AGENTS.md and the desktop wireframe were updated and re-rendered. Measured Tab order at 375 px: `skip-link > brand > lang-kk > lang-ru > lang-en > menu > (menu opened) Education`.
6. Final local run: **39/39 passed**.

Final chat reply (verbatim):

````markdown
Ревью готово. Отдельный агент нашёл 11 проблем, я проверил каждую по коду и пересчитал контраст сам.

**Решения:** 5 принято, 3 исправлено по-своему, 3 отклонено. Подробно всё в `docs/05_ai_review.md`.
- **Приняты:**
  - skip-link в тёмной теме имел контраст 2.08:1, теперь 9.08:1;
  - в меню добавлен пункт «Конфиденциальность»;
  - добавлен заголовок HSTS;
  - у кнопок языков появились нормальные названия для экранного диктора;
  - язык запоминается только по клику, а не из чужой ссылки.
- **Исправлены по-своему:**
  - цвет рамок полей: предложенный агентом цвет сам не проходил 3:1 (2.90), взял другой, 3.44:1;
  - порядок Tab: рецепт агента ломал десктоп, сделал иначе;
  - тест контраста: добавил недостающие пары вместо парсера CSS.
- **Отклонены с причинами:**
  - fallback `null` смешивал бы языки на странице;
  - проверка 404 уже сделана на хостинге (T-23);
  - email в 5 местах — это задокументировано, отложено.

**При исправлениях нашёлся дефект D-05.** Новый пункт меню переполнял шапку на 860 px. Я поднял точку перелома до 1024 px и добавил проверку. Итог: **39/39**.

**Сделай:**
1. Патч:
   ```
   git am "$HOME\Downloads\07-review.patch"
   git push
   ```
2. **Залей `htdocs-upload-v3.3.zip`** (в `/htdocs` удали всё → Upload & Unzip). Это финальная версия сайта.
3. **Ручной тест:** дай кому-нибудь телефон с сайтом на 5 минут и напиши мне, кто это был, какой телефон и что он сказал.
4. Пробегись по `docs/07_reflection.md`. Это черновик на 569 слов от твоего лица: поправь, если что-то не так.

Потом я проверю HSTS на хостинге, соберу PDF и презентацию, и ставим `v1.0`.
````

## Output used

`style.css` (`--control-border`, skip link), `index.html`/`404.html` (privacy link, aria-labels, DOM order, `?v=1.3`), `main.js` (focus into menu), `i18n.js` (store only explicit choice), `.htaccess` (HSTS), `content.js` (`nav.privacy`), `tests/check-site.mjs` (A-01 pairs, A-02, D-02), `docs/05_ai_review.md`, D-05, T-35.

## Problems found

- Two of the agent's concrete fixes were wrong as written: the F-02 colour fails 3:1 on the form surface, and the F-09 DOM order breaks desktop. Both were caught only because I checked the numbers and the layout instead of copying the suggestions.
- Applying a correct suggestion (F-03) caused a new layout bug (D-05). Review fixes need the same testing as any other change.
- The agent's claim that `03_design.md` contradicted NFR-02 was right. The documentation had copied the same gap as the code.

## Changes made

Commit "review: apply agentic review (5 accepted, 3 corrected, 3 rejected); fix D-05"; deployed re-check T-36.

## Verification sources

Independent WCAG contrast computation; `docs/evidence/automated-checks-local.txt` (39/39); the width and Tab-order script output quoted above; HSTS response header on the hosted site (T-36).
