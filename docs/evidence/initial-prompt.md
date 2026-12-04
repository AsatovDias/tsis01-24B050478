# Initial prompt and first usable output

- **Tool / platform:** Claude (claude.ai, agent workspace attached to the project "TSIS Software engineering")
- **Model:** Claude Opus 5.5 (`claude-opus-5-5`), as shown in the session
- **Date:** 4 December 2026, 21:39–22:10 (UTC+5)

The vibe-coding session was started with two messages. They are copied here exactly, including typos.

## Message 1 — 21:39 (planning, see `ai/exchange-01.md`)

Attached files: `tsis01-template 1.zip`, `Lesson 14 - Software Engineering - TSIS 01.pdf`, `TSIS #01 Submission Guide 1.pdf`, and a screenshot of the assignment in MS Teams.

```text
Привет это мой тсис 
и надо сделать пока дедлайн не прошел
гоу вместе все сделаем аккуратно и отлично
ты прочитай все что нужно аккуратно,внимательно и полностью
```

## Message 2 — 21:56: the initial prompt for generation (see `ai/exchange-02.md`)

Attached file: my portrait photo (`5440527106862423379.jpg`).

```text
ID: 24B050478, Assat Dias, Tuesday 13:00-16:00
Computer systems and Software , 3rd year student
previous school: Iqanat High School of Burabay (IQHSB)
Deep Learning , Introduction to Neuroscience , Business English i selected , currently studying subject introduction to machine learning, computer architecture, databases, completed interesting subject like operating systems and systems programming, Responsible Digital Entrepreneurship
Iqanat olympiad fynalist in 2021 and SDG impact hackathon silver winner
Внеучебная активность:i am interested in chess, football 
my hobby is building interesting projects
Projects: https://github.com/AsatovDias/trimbar (Local-first AI coding gateway & context profiler for Claude Code),
https://github.com/AsatovDias/text-processor-go (CLI text processor in Go),
https://github.com/AsatovDias/Soup (Soup training job queue)
plans : to go into in nazarbaev university for master degree, becoming great software engineer
diasasat@gmail.com (personal gmail), linkedin: https://www.linkedin.com/in/dias-assat-5711922a9/
я загрузил фото 
, в духе karpathy.ai из референсов.
насчет чекпойнтов такого вроде не было 
давай я могу проверить казахский перевод
```

### Context the agent had at that moment (context engineering)

- The full assignment (54-slide PDF) and the submission guide (4 pages): required content, markers (`data-testid`, `data-section`, `<html lang>`), 375 px rule, HTTPS, repository structure.
- The repository template (`tsis01-template.zip`) with all file names.
- The agent's own question list from message 1 (14 questions), which my message 2 answers point by point.
- Design reference chosen: karpathy.ai (restrained, chronological, clear project links).

In the same turn the agent first wrote `docs/01_requirements.md`, `docs/requirements.csv`, `docs/02_content_privacy.md` and `docs/03_design.md` (+ diagrams), and only then generated the code — so the code was generated **from** the requirements and design.

## First usable output

- Code: [`first-output/`](first-output/) — an exact copy of `src/` from commit `9ae82f0` ("feat: first vibe-coded version …"). The JPEG fallback of the photo is left out of the copy to avoid duplicating the image.
- Automated checks on the first output: [`automated-checks-first-output.txt`](automated-checks-first-output.txt) — 31/31 passed.
- Visual review of the screenshots found a defect the script missed: on desktop the portrait was squashed into an oval (most visible in Kazakh; the regression test later showed it in all three languages: 43, 50 and 64 px wide instead of 160) ([`defect-D01-portrait-squashed.png`](defect-D01-portrait-squashed.png)). Fixed in the next commit; see `docs/04_testing.md`.
