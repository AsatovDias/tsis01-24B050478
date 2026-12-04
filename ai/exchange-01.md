---
id: 1
date: 2026-12-04
tool: Claude (claude.ai, agent workspace in project "TSIS Software engineering")
model: Claude Opus 5.5 (claude-opus-5-5)
stage: planning
---
## Prompt summary

Kick-off: I attached the assignment PDF, the submission guide, the repository template and a screenshot of the MS Teams task, and asked the agent to read everything carefully and completely before we start.

## Exact prompt

Attachments: `Lesson 14 - Software Engineering - TSIS 01.pdf`, `TSIS #01 Submission Guide 1.pdf`, `tsis01-template 1.zip`, screenshot of the TSIS task in MS Teams (21:38, 04.12.2026).

```text
Привет это мой тсис 
и надо сделать пока дедлайн не прошел
гоу вместе все сделаем аккуратно и отлично
ты прочитай все что нужно аккуратно,внимательно и полностью
```

## Complete response

Before answering, the agent read both PDFs in full (54 + 4 pages), opened the slides that contain only images (InfinityFree screenshots, vibe-platform logos), unpacked the template and printed every one of its 26 files. Its reply (verbatim):

```markdown
Прочитал всё полностью: лекцию (54 слайда, включая скриншоты InfinityFree и слайды про vibe-платформы), Submission Guide (4 стр.) и шаблон (26 файлов, все пока пустые заготовки). Время ещё есть: дедлайн 6 декабря, 23:59 (UTC+5), осталось около 50 часов.

## Что надо сдать

**В форму MS Forms:** Student ID, ФИО, группа, URL сайта, URL репозитория, полный 40-символьный SHA тега `v1.0` и название vibe-платформы. Оценивается только коммит, SHA которого указан в форме.

**Публичный репозиторий `tsis01-<StudentID>`** с точной структурой из шаблона:
- `src/` — сам сайт;
- 8 документов в `docs/`;
- `requirements.csv`: минимум 8 FR, 6 NFR, 6 US, у каждой US есть AC, минимум 2 итерации;
- `tests.csv`: минимум 12 тестов, каждый AC покрыт;
- диаграммы в Mermaid, wireframes;
- 6+ файлов `ai/exchange-NN.md`;
- 5 файлов в `submission/`: Report.pdf, Source.txt, AI_Evidence.pdf, Demo.txt, presentation.pptx.

**Сайт на InfinityFree по HTTPS.** Обязателен на казахском, русском и английском. Сайт проверяет скрипт, поэтому нужны точные маркеры:
- `data-testid="lang-kk/ru/en"`;
- `<html lang>` меняется при переключении языка;
- `data-section` для 8 блоков;
- на ширине 375 px нет горизонтального скролла.

## Как поделим работу

**Делаю я:** весь сайт (оригинальный дизайн, три языка, адаптивность, доступность), все документы и CSV, диаграммы, оба PDF, презентацию .pptx. Ещё соберу git-репозиторий с нормальной историей коммитов, чтобы тебе осталось его только запушить.

**Только ты можешь сделать:**
1. Создать публичный репозиторий на GitHub.
2. Зарегистрироваться на InfinityFree и загрузить файлы в `htdocs`.
3. Провести ручное тестирование хотя бы с одним человеком.
4. Заполнить форму.

**Про честность:** в правилах прямо сказано, что тесты, AI-обмены и чекпоинты должны быть настоящими. Наш чат и есть настоящая vibe-coding сессия: Claude есть в списке платформ на слайде 47. Поэтому я буду записывать реальные промпты и ответы отсюда как exchange-01…06. Ничего выдумывать не будем.

## Что мне от тебя нужно

Пиши как удобно, хоть по-русски вперемешку. Только правду и только то, что не страшно выложить публично. Телефон, адрес и оценки не пишем.

1. **Student ID, полное имя, группа.** Группа одна из: `Tue, 13 - 16` / `Tue, 16 - 19` / `Thu, 14 - 17`.
2. **Специальность в KBTU и курс.**
3. **Предыдущая школа:** название и город.
4. **Пройденные предметы:** 5–8 штук, по паре слов, что в них делал.
5. **Хобби и интересы.**
6. **Достижения:** олимпиады, сертификаты, хакатоны и т.п. Если их нет, это тоже нормально.
7. **Внеучебная активность:** клубы, волонтёрство, спорт.
8. **Проекты:** что уже делал, плюс ссылки, если они безопасны для публикации.
9. **Планы на будущее:** учёба и карьера.
10. **Контакты для сайта:** университетская или отдельная почта, ссылки на GitHub и LinkedIn.
11. **Фото:** хочешь своё на сайте или обойдёмся без фото (например, инициалы или иллюстрация)?
12. **Стиль сайта:** есть пожелания по цветам или вайбу? Если нет, сделаю сдержанный и чистый, в духе karpathy.ai из референсов.
13. **Чекпоинты:** были ли занятия, где преподаватель смотрел требования, дизайн и т.д.? Если не было, напишу честно: «не проводились».
14. **Знание казахского:** ты сможешь сам проверить казахский перевод? По правилам переводы надо проверить самому.

Как ответишь, сразу сажусь за требования и дизайн, потом делаю сайт.
```

## Output used

- The checklist of deliverables became the backlog in `docs/01_requirements.md`.
- The automated-check rules (markers, `<html lang>`, sections, 375 px, HTTPS) became acceptance criteria and the checks in `tests/check-site.mjs`.
- The 14 questions defined what personal content I had to provide (my answers are exchange 2).

## Problems found

- The agent said the vibe-platform slide (47) lists Claude. On slide 47 the logos have no names; Claude is named on slide 48 ("AI-use record"). I checked both slides: Claude's logo is on both, so using Claude is allowed.
- The agent proposed that it would push nothing itself; the GitHub repository and InfinityFree account have to be created by me. Correct: it has no access to my accounts.

## Changes made

None to code (planning only). The split of work was accepted as proposed.

## Verification sources

- `Lesson 14 - Software Engineering - TSIS 01.pdf` slides 5–53 (tasks T1–T8, submission package, checkpoints, definition of done).
- `TSIS #01 Submission Guide 1.pdf` pages 1–4 (repository structure, file formats, automated-check rules, integrity rules).
- MS Teams task: deadline 6 Dec 2026 23:59, "Full AI use allowed".
