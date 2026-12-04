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
- **Self-review:** 5 Dec 2026, ≈ 00:20–00:35, after the deployed tests (T-18 … T-33), refactoring, the agentic review and the manual test.
- **Reviewed:** traceability table (every AC → test), 37 executed tests, defects D-01 … D-05, agentic review R-01 … R-11, manual test by a friend (T-37).
- **What changed:** 5 review suggestions accepted, 3 corrected, 3 rejected; D-05 found while applying them; contrast tests extended (A-01, A-02); privacy statement corrected (D-02).

## 05 Launch

- **Teacher review:** not held.
- **Self-review:** 5 Dec 2026, after uploading the final site (v3.3) and the hosted check T-36.
- **Reviewed:** public URL over HTTPS, HSTS and caching headers, all three languages, reflection, submission package (01–05), `submission.json`.
- **What changed:** release tagged `v1.0`; known limitations written into `submission.json` and `04_Demo.txt`.
