# Content, privacy and ethics

All text lives in one file, [`src/assets/js/content.js`](../src/assets/js/content.js), with one dictionary per language.
Every key exists in all three languages; test **S-01** fails if any key is missing or empty.

## Content inventory (kk, ru, en)

| Section (`data-section`) | Item | kk | ru | en | Source | Owner |
| --- | --- | --- | --- | --- | --- | --- |
| intro | Name, programme, introduction | ✔ | ✔ | ✔ | Written by Dias, wording drafted with Claude | Dias Assat |
| intro | Portrait photo (`dias-assat.webp/.jpg`) | alt ✔ | alt ✔ | alt ✔ | Selfie taken by Dias himself; cropped and resized, metadata stripped | Dias Assat |
| education | KBTU, major, year; Iqanat High School of Burabay | ✔ | ✔ | ✔ | Dias | Dias Assat |
| subjects | 8 subjects (2 completed, 3 current, 3 electives) with descriptions | ✔ | ✔ | ✔ | Subject list from Dias; descriptions are general course topics | Dias Assat |
| activities | Iqanat olympiad finalist (2021), SDG Impact Hackathon silver; chess, football, side projects | ✔ | ✔ | ✔ | Dias | Dias Assat |
| projects | trimbar, text-processor-go, Soup + links | ✔ | ✔ | ✔ | Dias's public GitHub; trimbar description checked against its README | Dias Assat |
| plans | Master's at Nazarbayev University; software engineering career | ✔ | ✔ | ✔ | Dias | Dias Assat |
| contact | Email, LinkedIn, GitHub, form labels, 3 validation messages, confirmation | ✔ | ✔ | ✔ | Dias | Dias Assat |
| privacy | 3-paragraph privacy statement | ✔ | ✔ | ✔ | Written for this site | Dias Assat |
| all | Navigation, buttons, skip link, page `<title>`, meta description, 404 page | ✔ | ✔ | ✔ | Written for this site | Dias Assat |
| all | Favicon (`favicon.svg`, "DA" monogram) | — | — | — | Drawn for this site as SVG | Dias Assat |

No external photographs, icons, fonts, certificates or third-party components are used on the site. See [`LICENSES.md`](../LICENSES.md).

## Public / private / omitted

| Personal detail | Class | Where / why |
| --- | --- | --- |
| Full name (Dias Assat) | Public | Site, repository |
| University, major, year of study | Public | Site |
| Previous school (name, town Burabay) | Public | Site; only the school, no class or years |
| Subjects taken | Public | Site; **no grades** |
| Achievements (olympiad finalist, hackathon silver) | Public | Site, as text only; no certificate scans |
| Hobbies and interests | Public | Site |
| Portrait photo | Public | Own photo, published by my choice |
| Email `diasasat@gmail.com` | Public | Site contact section (chosen contact channel) |
| LinkedIn, GitHub profiles | Public | Site |
| Student ID 24B050478 | Public in repository only | Required by the course in the repository name and `submission.json`; **not** shown on the website |
| Group / schedule | Public in repository only | `submission.json` (course requirement) |
| Hosting and GitHub passwords | Private | Never committed; stored only in my password manager |
| Phone number | Omitted | Not needed; email is enough |
| Home address, city of residence | Omitted | Safety |
| Date of birth, ID numbers, documents | Omitted | Safety, identity theft |
| Grades / GPA | Omitted | Course rules; private academic data |
| Photos of other people | Omitted | None used |

## Permissions

- No information or photographs about other people are published, so no third-party permission was needed.
- The portrait is my own photo, taken by me.
- The names of KBTU, Iqanat High School of Burabay, Nazarbayev University, Iqanat olympiad and SDG Impact Hackathon are used only as factual references; no logos are used.

## Risk assessment: oversharing, copyright, false claims, bias, account security

| Risk | What could go wrong | Mitigation | Residual risk |
| --- | --- | --- | --- |
| Oversharing | Personal details let strangers locate or impersonate me | Classification above; no phone, address, DOB, documents; photo metadata (EXIF) stripped | Low: email may receive spam |
| Copyright | Using someone else's photos, icons, fonts or code | Only my own photo, self-made SVG favicon, system fonts, code written for this project; no CSS framework or icon pack | Very low |
| False claims | AI "improves" my profile with invented awards, skills or projects | Every claim comes from my own list; AI was told not to invent facts; I checked each sentence; project text checked against GitHub | Low |
| Bias in generated text | AI text is boastful, generic or culturally off; Kazakh translation is literal or unnatural | Neutral, factual tone; Kazakh and Russian read by me on the deployed site (desktop and phone, T-38); no comparisons with other people | Medium for Kazakh until reviewed (task B-09) |
| Account security | Hosting, GitHub or email accounts taken over, site defaced | Unique strong passwords, 2FA on GitHub and Google, no credentials in the repository or commit history (test S-03), FTP not shared | Low |
| Spam / scraping of email | Bots collect the published address | Accepted risk: a public contact is required; Gmail spam filter; form uses `mailto:` so no server endpoint can be abused | Low |
| Phishing look-alike | Someone copies the site | Site links only to my real profiles; no login, so no credentials to steal | Low |

## Contact method

- **Email** (`mailto:` link) and **LinkedIn** are the main channels; **GitHub** for code.
- The **contact form** validates name, email and message in the browser, then opens the visitor's own email app with a prepared message. Nothing is sent to or stored on the server, so the site never holds visitor data and needs no database or spam protection.
- No phone number or messenger is published.
