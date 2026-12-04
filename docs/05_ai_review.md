# AI workflow and agentic review

## Context given to the agent

The review was done on 5 December 2026 by a **separate** Claude agent (general-purpose subagent, model Claude Opus 5.5). It was started from the main session at my request (`ai/exchange-06.md`) and had not seen how the code was written. It was told **not to modify files**. Its context was deliberately complete and specific (context engineering):

- Requirements: `docs/01_requirements.md`, `docs/requirements.csv` (FR-01 … FR-11, NFR-01 … NFR-08, AC-01 … AC-12).
- Design and conventions: `docs/03_design.md`, `AGENTS.md`.
- The submission-guide rules for automated checks (markers, `<html lang>`, sections, charset/viewport/title, alt, 375 px, HTTPS).
- A repository map of `src/` and `tests/` with one line per file.
- Constraints: free static hosting, no server code, no PHP `mail()`, no frameworks or third-party requests.
- Four review dimensions: requirements, security, accessibility (WCAG 2.1 AA, compute contrast), maintainability.
- An output format: at most 12 findings, each with ID, dimension, severity, file and lines, quoted code, why it matters, and a suggested fix. Only findings that were verified in the code.

The agent read all files, computed contrast ratios with a script and checked the dictionaries with Node. It returned **11 findings (F-01 … F-11)**. I verified every one in the code before deciding. Contrast values were re-computed independently with the WCAG formula.

## Review findings

| ID | Suggestion | Decision | Reason | Evidence (commit, file, test) |
| --- | --- | --- | --- | --- |
| R-01 | **F-01** (a11y, high): skip link uses hard-coded `color: #fff`; on the dark-mode accent `#8cb8e3` that is **2.08:1** | accepted | Re-computed: 2.08:1, fails WCAG 1.4.3 for the first element a keyboard user reaches. `var(--on-accent)` gives 9.08:1 and follows the AGENTS.md "colours only through variables" rule | `style.css` `.skip-link`; commit "review: …"; A-01 now includes the pair "dark skip link (F-01) 9.1" |
| R-02 | **F-03** (requirements, medium): navigation has no link to `#privacy`, which contradicts NFR-02 "every section reachable in one click" | accepted | Verified: 6 links, none to privacy; the design doc repeated the gap. Added a 7th link `nav.privacy` in kk/ru/en and updated `03_design.md` | `index.html`, `content.js`; B-07 (all anchors resolve); led to D-05 below |
| R-03 | **F-04** (security, medium): no `Strict-Transport-Security` header (our own T-25 had noted it) | accepted | Correct, and HSTS closes the first-request downgrade gap. Used `max-age=31536000` **without** `includeSubDomains`/`preload`, as the agent advised, because `freedev.app` is a shared parent domain | `.htaccess`; deployed header check T-36 |
| R-04 | **F-08** (a11y, low): language buttons are announced as "K K", "R U" | accepted | Verified; added `aria-label="Қазақша" / "Русский" / "English"` (language names do not change with the UI language). `data-testid` unchanged | `index.html`, `404.html`; B-04 still passes |
| R-05 | **F-10** (requirements, low): `apply()` saves the language on every load, so opening a shared `?lang=en` link overwrites a visitor's saved choice | accepted | Verified in `i18n.js`: `storage.set()` was inside `apply()`. Now only an explicit click is stored, which matches FR-10 "language choice is remembered" | `i18n.js`; B-05 (choice persists after reload) passes |
| R-06 | **F-02** (a11y, medium): input and button borders `#e2e6eb` are only 1.17–1.42:1 (WCAG 1.4.11 needs 3:1); suggested `--control-border: #8a939e` light / `#6b7480` dark | corrected | The problem is real, but the suggested light colour **itself fails**: `#8a939e` on the form surface `#f5f7fa` is 2.90:1. I used `#7d8691` (3.69:1 on white, 3.44:1 on surface) and kept `#6b7480` for dark (3.90 / 3.50) | `style.css` `--control-border`; new check **A-02** (all four pairs ≥ 3:1) |
| R-07 | **F-09** (a11y, low): on mobile the visual order is brand → languages → Menu, but Tab order is brand → Menu → nav → languages; suggested moving the language group before the Menu button and keeping nav after the toggle | corrected | Following the suggestion literally would put the nav **after** the language buttons on desktop and break the desktop order instead. I ordered the DOM brand → nav → languages → Menu (matches both layouts, because the mobile nav is an absolutely positioned dropdown) and, when the menu opens, focus moves to its first link | `index.html`, `main.js`; measured Tab order on 375 px: skip-link > brand > lang-kk > lang-ru > lang-en > menu > (open) "Education" |
| R-08 | **F-05** (tests, medium): A-01 uses hand-typed colours and misses the failing pairs; suggested parsing `style.css` or using computed styles | corrected | Agreed that the coverage was incomplete (it missed F-01 and F-02). Within the time box I added the missing pairs (dark skip link, dark error/ok on surface, light/dark tag) and a separate 3:1 border check A-02, instead of a CSS parser. Parsing remains a next step | `tests/check-site.mjs` A-01, A-02 |
| R-09 | **F-07** (maintainability, low): `t()` returns `""` for a missing key, wiping the English fallback; suggested returning `null` and skipping the assignment | rejected | Skipping the assignment would leave the **previous language's** text in place after a switch (e.g. Russian words on the Kazakh page), which is worse than an empty element. Missing keys are already prevented by S-01 (identical key sets, no empty strings, every used key present), so the case cannot reach production | S-01 in every run; `i18n.js` unchanged |
| R-10 | **F-11** (tests, low): E-01 only opens `404.html` directly with status 200, not a real missing URL | rejected | The real behaviour was already verified on the host, where `.htaccess` applies: `/this-page-does-not-exist-123` returned **404** with our page (T-23), and `/no-such-page` rendered it with its assets (screenshot `deployed-404-kk.jpg`). A local test cannot check `ErrorDocument`, because `python -m http.server` ignores `.htaccess` | `tests.csv` T-23; `ai/exchange-03.md` |
| R-11 | **F-06** (maintainability, low): the email address is hard-coded in 5 places in 3 files | rejected | Valid observation, but the address is part of the visible translated confirmation text by design, and a placeholder system adds code for a value that has not changed. The risk is mitigated by documenting it; deferred to the next release | `AGENTS.md` (contact address note) |

**Summary:** 5 accepted, 3 corrected, 3 rejected.

## Regression found while applying the review (D-05)

Adding the 7th navigation link (R-02) made the Russian header 923 px wide at the old 860 px breakpoint, which caused horizontal scrolling between 860 and ~1000 px. My own extra check caught it before release. The breakpoint for the inline navigation moved to **1024 px**, and new check **D-02** asserts that kk/ru/en fit at 1024 px (`{"kk":1024,"ru":1024,"en":1024}`). Lesson: every accepted review suggestion is a code change and needs the same tests as any other change.

## Results

Local checks after the review: **39/39 passed** (`evidence/automated-checks-local.txt`). Deployed re-check after upload: T-36 in `tests.csv`.
