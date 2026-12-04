# Requirements baseline

Project: trilingual (kk / ru / en) personal website of Dias Assat, built with a documented vibe-coding workflow.
Machine-readable list of all requirements, user stories and acceptance criteria: [`requirements.csv`](requirements.csv).
Requirements were written **before** any code was generated (see `ai/exchange-01.md`, `ai/exchange-02.md`).

## Target audience

| Audience | What they need |
| --- | --- |
| Course teacher / assessor | Check required content, three languages, mobile layout and engineering evidence |
| Recruiters and internship mentors | Quickly see education, skills, projects and how to get in touch |
| Admissions (future Master's at Nazarbayev University) | A short, truthful academic profile |
| Classmates and the developer community | Links to my open-source projects |
| Kazakh-, Russian- and English-speaking visitors | Read everything in their preferred language |

## User goals

1. Understand in under a minute who I am: KBTU, major, year, interests.
2. Read the site in Kazakh, Russian or English and switch at any moment without losing their place.
3. See my coursework, achievements and activities.
4. Open my projects on GitHub.
5. Contact me without the site collecting their data.
6. Use the site on a phone as comfortably as on a laptop, with a keyboard or a screen reader.

## Scope

In scope:

- One main page with eight sections: intro, education, subjects, activities, projects, plans, contact, privacy.
- A 404 page with the same language switcher.
- Language switching (kk / ru / en) on every page, remembered in the browser.
- A contact form with client-side validation that opens the visitor's own email app (no server storage).
- Responsive layout (from 320 px phones to wide desktops), light and dark colour schemes, subtle animations.
- Deployment to InfinityFree on a free subdomain over HTTPS.

## Constraints

- Free hosting only (InfinityFree), free subdomain, no purchased domain or subscription.
- Free tier of the vibe-coding tool (Claude, claude.ai).
- Static hosting: no Node.js server; PHP `mail()` is not available on InfinityFree free plans.
- Deadline: 6 December 2026, 23:59 (UTC+5). Work started 4 December 2026.
- Required automated-check markers (`data-testid`, `data-section`, `<html lang>`), see the submission guide.
- The repository is public: no secrets or private data, including in the commit history.

## Risks

| ID | Risk | Likelihood | Impact | Mitigation |
| --- | --- | --- | --- | --- |
| RK-01 | Machine-quality Kazakh translation | Medium | High | Dias reads the Kazakh version himself on the deployed site; untranslated text is caught by test S-01 / B-L-kk |
| RK-02 | Oversharing personal data | Low | High | Classification in `02_content_privacy.md`; no phone, address, grades or documents |
| RK-03 | InfinityFree downtime or its browser check blocks automated tools | Medium | Medium | Static files only, local test run as backup evidence, limitation documented |
| RK-04 | AI generates inaccurate claims (e.g. invented projects or awards) | Medium | High | All claims taken only from Dias's own list; project descriptions checked against GitHub |
| RK-05 | Short timeline (≈ 2 days) | High | Medium | Small scope, no framework, two short iterations |
| RK-06 | Layout breaks with long Kazakh / Russian words | Medium | Medium | Tests at 375 px in all three languages, screenshots reviewed |

## Exclusions

- No authentication or private area (nothing on the site needs one; `has_auth: false`).
- No database, server-side form handling, comments or blog.
- No analytics, cookies, trackers or third-party scripts and fonts.
- No grades, certificates or documents, no phone number or home address.
- No additional languages beyond kk / ru / en in this release.

## Functional requirements (summary)

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-01 | Visitor can switch language (kk / ru / en) on every page; `<html lang>` follows | high |
| FR-02 | Intro section: name, study programme, short introduction, photo | high |
| FR-03 | Education section: KBTU, major, year, previous high school | high |
| FR-04 | Subjects section: completed, current and elective subjects with descriptions | high |
| FR-05 | Activities section: achievements, hobbies, extracurricular activities | high |
| FR-06 | Projects section with safe links to public GitHub repositories | high |
| FR-07 | Plans section: future study and career plans | high |
| FR-08 | Contact section with email, LinkedIn, GitHub and a validated contact form | high |
| FR-09 | Privacy statement section | high |
| FR-10 | Language choice is remembered and can be set via `?lang=` | medium |
| FR-11 | Trilingual 404 page with a link back home | low |

## Non-functional requirements (summary)

| ID | Category | Requirement |
| --- | --- | --- |
| NFR-01 | Responsiveness | No horizontal scrolling at 375 px; layout works from 320 px to 1920 px |
| NFR-02 | Usability | Every section reachable from the navigation in one click; language switcher always visible |
| NFR-03 | Accessibility | Semantic landmarks, alt text, skip link, visible focus, labels, contrast ≥ 4.5:1 (WCAG AA) |
| NFR-04 | Privacy | The site's code sets no cookies and uses no analytics or trackers (the host's own anti-bot cookie is disclosed); no phone, address, grades or documents |
| NFR-05 | Security | HTTPS only, no `http://` assets, no secrets in the repository, security headers, input validation |
| NFR-06 | Performance | Page weight under 300 KB, no external requests, no render-blocking scripts |
| NFR-07 | Maintainability | Content separated from markup and styles; no build step or dependencies; documented conventions |
| NFR-08 | Compatibility | Works in current Chrome, Edge, Firefox and mobile Safari / Chrome |

## User stories and acceptance criteria

| Story | Acceptance criteria (Given / When / Then) |
| --- | --- |
| **US-01** As a visitor I want to read the site in my language (kk, ru or en) | **AC-01** Given the home page, When I select KK, Then all text is Kazakh and `<html lang="kk">` · **AC-02** same for RU · **AC-03** same for EN · **AC-04** Given I chose RU, When I reload the page, Then it is still Russian |
| **US-02** As a teacher or recruiter I want to see the education quickly | **AC-05** Given any screen size, When I choose "Education" in the navigation, Then the section with KBTU, major, year and previous school is shown |
| **US-03** As a recruiter I want to open the student's projects | **AC-06** Given the projects section, When I click a project link, Then the GitHub repository opens over HTTPS in a new tab |
| **US-04** As a visitor I want to contact Dias without giving my data to the site | **AC-07** Given an empty or invalid form, When I submit, Then translated error messages are shown and nothing is sent · **AC-08** Given valid input, When I submit, Then a confirmation is shown and my email app opens with a prepared message |
| **US-05** As a phone user I want to read the site comfortably | **AC-09** Given a 375 px screen, When the page loads in any language, Then there is no horizontal scrolling and the menu button opens the navigation |
| **US-06** As a keyboard or screen-reader user I want to use every feature | **AC-10** Given keyboard only, When I press Tab, Then the skip link is focused first, focus is visible, and every image has alt text |
| **US-07** As a visitor I want to know what happens with my data | **AC-11** Given the privacy section, When I read it in any language, Then it states accurately which cookies exist (none from my code, one technical cookie from the host), that no analytics are used and that form data is not stored |
| **US-08** As a visitor who followed a broken link I want a way back | **AC-12** Given a URL that does not exist, When it opens, Then a 404 page in my language offers a link to the home page |

## Backlog and iterations

Prioritised backlog (MoSCoW). Status as of the release.

| # | Item | Linked IDs | Priority | Iteration | Status |
| --- | --- | --- | --- | --- | --- |
| B-01 | Requirements baseline, privacy review | all | Must | 1 | done |
| B-02 | Sitemap, wireframes, UML, architecture | NFR-07 | Must | 1 | done |
| B-03 | Page structure with all 8 sections | FR-02 … FR-09 | Must | 1 | done |
| B-04 | kk / ru / en dictionaries and switcher | FR-01, FR-10 | Must | 1 | done |
| B-05 | Responsive layout and mobile menu | NFR-01, NFR-02 | Must | 1 | done |
| B-06 | Contact form with validation | FR-08, NFR-05 | Must | 1 | done |
| B-07 | Automated browser checks | all AC | Must | 1 | done |
| B-08 | Fix defects from screenshot review | NFR-01 | Must | 2 | see `04_testing.md` |
| B-09 | Kazakh translation review by Dias | FR-01 | Must | 2 | see `04_testing.md` |
| B-10 | Agentic code review and corrections | NFR-03, NFR-05, NFR-07 | Must | 2 | see `05_ai_review.md` |
| B-11 | Deploy to InfinityFree, tests on the hosted site | NFR-05 | Must | 2 | see `06_deployment.md` |
| B-12 | Manual test with another person | all AC | Must | 2 | see `04_testing.md` |
| B-13 | Dark colour scheme | NFR-03 | Could | 1 | done |
| B-14 | 404 page | FR-11 | Could | 1 | done |
| B-15 | Extra language (e.g. Turkish) | — | Won't (this release) | — | not planned |

**Iteration 1 — 4 December 2026:** requirements, privacy review, design, first vibe-coded version, automated checks.
**Iteration 2 — 5–6 December 2026:** defect fixes, translation review, agentic review, deployment, manual testing, report.

What changed after each checkpoint is recorded in [`08_checkpoints.md`](08_checkpoints.md). No formal teacher checkpoint meetings were held for this project; iteration reviews were done by me.
