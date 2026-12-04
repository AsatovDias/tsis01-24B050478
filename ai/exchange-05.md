---
id: 5
date: 2026-12-05
tool: Claude (claude.ai, agent workspace)
model: Claude Opus 5.5 (claude-opus-5-5)
stage: refactoring
---
## Prompt summary

Refactor the JavaScript and CSS without changing behaviour; all automated checks must stay green.

## Exact prompt

```text
Сделай рефакторинг JS и CSS без изменения поведения, тесты должны остаться зелёными.
```

## Complete response

The agent first measured the files (`i18n.js` 124 lines, `main.js` 133, `style.css` 632). Then it:

1. Rewrote `i18n.js`: split `apply()` into `translateTexts`, `translateAttributes`, `translateMeta`, `syncButtons` and `syncUrl`; added `each()`, a `storage` object with `get`/`set`, a candidate list in `detect()` and a `HOST_PARAMS` constant for the D-03 rule.
2. Rewrote the form part of `main.js`: a `RULES` table (check + error key per field), `readValues`, `validate(values)`, one `setMessage(box, key)` helper with a single `data-msg-key` attribute instead of `data-error-key` + `data-status-key`, and `mailtoLink(values)`.
3. In `style.css`: added `--on-accent` (removes the separate dark-mode block for `.button`) and `--radius-sm`, and merged the two `:empty` rules.
4. Bumped the asset version to `?v=1.2` in `index.html` and `404.html`, following the AGENTS.md rule from D-04.
5. Checked the syntax with Node, ran `tests/check-site.mjs`: **37/37 passed**.
6. Compared the 9 screenshots of this run with the previous run pixel by pixel: 8 identical. `desktop-kk.png` differed in the photo area only. The agent compared two earlier runs **from before the refactoring** and found the same region different there too (max difference 3/255), so it classified it as anti-aliasing noise, not a behaviour change.

Final chat reply (verbatim):

````markdown
Рефакторинг готов, поведение не изменилось.

**Что поменял:**
- **`i18n.js`:** длинную `apply()` разбил на маленькие функции (`translateTexts`, `translateAttributes`, `translateMeta`, `syncButtons`, `syncUrl`). Доступ к `localStorage` вынес в объект `storage`, а выбор языка стал списком кандидатов. Параметры хостинга (`i`) теперь лежат в одной константе.
- **`main.js`:** валидация формы описана таблицей `RULES`: правило и ключ ошибки для каждого поля. Раньше было три повтора. Один помощник `setMessage` теперь показывает и переводит и ошибки, и подтверждение, вместо двух механизмов (`data-error-key` / `data-status-key`). Сборка письма вынесена в `mailtoLink()`.
- **`style.css`:** отдельный блок тёмной темы для кнопки заменён переменной `--on-accent`, радиус вынесен в переменную `--radius-sm`, два одинаковых правила `:empty` объединены в одно.
- Версия ассетов поднята до `?v=1.2`, по правилу из AGENTS.md.

**Доказательства:**
- все 37 проверок проходят;
- 8 из 9 скриншотов совпали **до пикселя**;
- в `desktop-kk` отличается только сглаживание фото (максимум 3 из 255), и это же различие есть между двумя прогонами ещё до рефакторинга, то есть это шум, а не изменение. Отчёт: `docs/evidence/refactor-pixel-diff.txt`.

**Сделай:**
1. Примени патч:
   ```
   git am "$HOME\Downloads\06-refactoring.patch"
   git push
   ```
2. **Залей на хостинг `htdocs-upload-v3.2.zip`** так же, как раньше: в `/htdocs` удали всё → Upload & Unzip. Изменились JS и CSS, поэтому без этого сайт останется на старой версии.
3. **Сразу отправь последний промпт** (exchange-06, review):
   > Запусти отдельного агента, пусть проверит код по требованиям, безопасности, доступности и поддерживаемости.
````

## Output used

All three refactored files, `?v=1.2`, test T-34, `docs/evidence/refactor-pixel-diff.txt`.

## Problems found

- A screenshot difference first looked like a regression; it was explained by comparing two runs from before the change, which is the right way to rule out a false alarm.
- The refactoring changed JS/CSS, so the site had to be uploaded again (v3.2). Forgetting this would leave the hosted site on the old code.
- While refactoring, the agent kept the skip link's hard-coded white text. With the light accent colour in dark mode this may have low contrast; left for the code review, because fixing it would change behaviour.

## Changes made

Refactoring commit; `tests.csv` T-34; run 6 in `04_testing.md`.

## Verification sources

`docs/evidence/automated-checks-local.txt` (37/37), `docs/evidence/refactor-pixel-diff.txt`, `git diff` of the commit.
