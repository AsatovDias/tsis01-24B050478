# Supervision checkpoints

**No formal teacher supervision meetings were held for this project.** The work was done between 4 and 6 December 2026. To keep the process traceable, I reviewed each checkpoint topic myself at the end of the corresponding stage. Each section records the date, what was reviewed and what changed. A teacher review is recorded only if one actually takes place.

## 01 Requirements

- **Teacher review:** not held.
- **Self-review:** 4 Dec 2026, after `docs/01_requirements.md`, `requirements.csv` and `02_content_privacy.md` were written (commits `f5162b6`, `2f42112`).
- **Reviewed:** scope, public/private/omitted content, 11 FR, 8 NFR, 8 user stories, 12 acceptance criteria, backlog.
- **What changed:** grades, phone number and home address were classified as *omitted*; the Student ID was kept out of the website (repository only); authentication was excluded because no content needs protection.

## 02 Design

- **Teacher review:** not held.
- **Self-review:** 4 Dec 2026, commit `c75b6d6`.
- **Reviewed:** sitemap, desktop and mobile wireframes, sequence and component diagrams, architecture, multilingual plan, design decisions DD-01 … DD-05.
- **What changed:** the language buttons were kept outside the collapsible mobile menu, so they stay visible on every screen width; a `mailto:` form was chosen because InfinityFree's free plan has no `mail()`.

## 03 Prototype

- **Teacher review:** not held.
- **Self-review:** 4 Dec 2026, first local version, commit `9ae82f0`.
- **Reviewed:** first generated version, repository structure, automated checks (31/31), screenshots.
- **What changed:** screenshot review found defect D-01 (squashed portrait); fixed in `671bb25` with a regression test.
- **Identified risks:** Kazakh translation quality (needs review by me), InfinityFree browser check, short timeline.

## 04 Quality

- **Teacher review:** not held.
- **Self-review:** to be recorded after the agentic review, translation review and manual user test (iteration 2).

## 05 Launch

- **Teacher review:** not held.
- **Self-review:** to be recorded after deployment and the hosted-site checks (iteration 2).
