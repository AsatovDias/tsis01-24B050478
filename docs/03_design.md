# Design

## Sitemap and wireframes

All diagram sources are editable and stored in [`diagrams/`](diagrams/) (`.mmd` = Mermaid; wireframes are hand-written SVG). Rendered `.svg` / `.png` copies are next to the sources.

| Artefact | Source | Rendered |
| --- | --- | --- |
| Sitemap | `diagrams/sitemap.mmd` | `sitemap.svg`, `sitemap.png` |
| Wireframe, desktop (≥ 1024 px) | `diagrams/wireframe-desktop.svg` | `wireframe-desktop.png` |
| Wireframe, mobile (375 px) | `diagrams/wireframe-mobile.svg` | `wireframe-mobile.png` |

The site is one main page (`/`) with eight anchored sections plus a `404.html` page. External destinations (GitHub, LinkedIn, `mailto:`) open in a new tab or in the visitor's email app.

## UML diagrams

| Diagram | Kind | Source |
| --- | --- | --- |
| Loading the page and switching language | Sequence diagram | [`diagrams/sequence-language-switch.mmd`](diagrams/sequence-language-switch.mmd) |
| Pages, scripts, stylesheet, server config, tests | Component / class diagram | [`diagrams/component-diagram.mmd`](diagrams/component-diagram.mmd) |

## Architecture and page structure

A **static website**: HTML + CSS + vanilla JavaScript, no framework, no build step, no server code and no database. It is uploaded as-is to InfinityFree `htdocs/`.

```
src/
├── index.html            # main page: header, 8 sections, footer (English text by default)
├── 404.html              # trilingual "page not found"
├── .htaccess             # HTTPS redirect, 404 page, security headers, caching
└── assets/
    ├── css/style.css     # all styles, CSS variables, light/dark, one breakpoint (1024px)
    ├── js/content.js     # ALL texts: SITE_CONTENT = { en, ru, kk }
    ├── js/i18n.js        # language detection + switching (window.I18N)
    ├── js/main.js        # mobile menu, reveal animation, contact form validation
    └── img/              # dias-assat.webp/.jpg (480×480), favicon.svg
```

Page structure (landmarks): `header` (brand, `nav`, language group, menu button) → `main` with `section[data-section]` × 8 → `footer`. Every section has an `h2` connected through `aria-labelledby`; the intro has the single `h1`.

## Navigation

- Sticky header on every page. On desktop the seven links (Education … Contact, Privacy) are always visible; on screens below 1024 px they collapse behind a **Menu** button (`data-testid="menu"`, `aria-expanded`, closes on link click or Esc).
- The **language buttons stay visible at every width**, outside the collapsible menu, so a visitor never has to look for them.
- In-page anchors with smooth scrolling (disabled with `prefers-reduced-motion`); `scroll-padding-top` keeps headings below the sticky header.
- A skip link is the first focusable element. "Back to top" in the footer, "Back to the home page" on the 404 page.

## Language switching

1. `index.html` contains English text by default, so the page is readable even without JavaScript.
2. Every translatable node has `data-i18n="key"`; attributes (image `alt`, `aria-label`) use `data-i18n-attr="alt:key"`. The page `<title>` and meta description are set from `data-title-key` / `data-desc-key` on `<body>`.
3. On load `i18n.js` picks the language in this order: `?lang=` in the URL → `localStorage["lang"]` → browser language (`kk` or `ru`) → `en`.
4. `apply(lang)` replaces every text from `SITE_CONTENT[lang]`, sets `<html lang>`, updates `aria-pressed` on the buttons (`data-testid="lang-kk|ru|en"`), saves the choice, writes `?lang=` into the URL with `history.replaceState` (shareable links, no reload, scroll position kept) and fires a `langchange` event.
5. `main.js` listens to `langchange` and re-translates any visible form errors or confirmation.
6. If a key were missing in one language, `t()` falls back to English instead of showing nothing; test S-01 makes sure this never happens in the release.

See the sequence diagram for the full flow.

## Storage

- **No server-side storage and no database.** The site never receives visitor data.
- **Browser:** only `localStorage["lang"]` (two letters). Access is wrapped in `try/catch`; when storage is blocked the switcher still works, the choice is just not remembered (test E-02).
- **No cookies** are set by the site. (InfinityFree's own anti-bot check may set a technical cookie on the first visit; see `06_deployment.md`.)
- **Source files:** GitHub repository (public) is the backup of all source code and documents; the released version is tagged `v1.0`.

## Design decisions and trade-offs

| ID | Decision | Alternatives considered | Why | Trade-off accepted |
| --- | --- | --- | --- | --- |
| DD-01 | **One page with anchored sections** (+ 404) | Separate HTML page per topic (education.html, projects.html …) | The content is short; one page is faster to read and to switch language on, and the language buttons exist once per page. Simple for automated checks. | The page is long on mobile; mitigated with the sticky header, menu and "Back to top". Individual sections cannot have their own `<title>`. |
| DD-02 | **Client-side switching from one JS dictionary** (`content.js`) | (a) Three static copies `/kk/`, `/ru/`, `/en/`; (b) PHP that renders the language on the server | One HTML structure → layouts can never drift apart between languages; content separated from presentation; translators edit one file; instant switching without reload. | Search engines see English HTML first; non-English text needs JavaScript. Acceptable for a personal site; documented as a known limitation. |
| DD-03 | **Contact form that opens a `mailto:` message** | PHP `mail()` form; third-party form service (Formspree etc.) | InfinityFree free plans do not allow `mail()`; third-party services would send visitor data to another company and add an external script. `mailto:` stores nothing. | The visitor needs an email app configured; the address is visible to bots. The confirmation message gives the address as a fallback. |
| DD-04 | **No CSS framework, system fonts, hand-made favicon** | Bootstrap / Tailwind, Google Fonts, icon packs | Smallest page weight, no external requests (privacy, CSP `'self'` only), no licences to track, original design. | More CSS written by hand; fewer ready-made components. |
| DD-05 | **Content visible without animation** — sections only slide slightly into place | Fade-in from `opacity: 0` | Content is never hidden if JavaScript or IntersectionObserver fails, and full-page screenshots/checkers see everything. | A more subtle animation. |

## Reused components

No third-party code, styles, fonts, icons or images are shipped on the website. Everything in `src/` was written for this project (generated with Claude and reviewed/edited by me).

Tools used only during development (not shipped to visitors): Playwright (Apache-2.0) for tests, Mermaid CLI (MIT) to render diagrams. Full list with licences: [`LICENSES.md`](../LICENSES.md).
