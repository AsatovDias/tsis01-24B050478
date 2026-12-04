---
id: 3
date: 2026-12-04
tool: Claude (claude.ai) + Claude in Chrome extension (my own Chrome on Windows)
model: Claude Opus 5.5 (claude-opus-5-5)
stage: testing
---
## Prompt summary

After the first deployment I asked the agent to test the hosted site in all three languages on desktop and mobile, including HTTPS, links, the form and the 404 page, and to update `tests.csv` and `04_testing.md`.

## Exact prompt

```text
Сайт задеплоен на https://24b050478.freedev.app — проверь его в трёх языках на десктопе и мобильном, проверь HTTPS, ссылки, форму и 404, обнови tests.csv и 04_testing.md.
```

## Complete response

The agent first tried its server-side web fetcher, which could not load the site because of InfinityFree's JavaScript security check. It then asked me to connect a browser. I connected Claude in Chrome, and after two "Try the browser again" retries the extension connected. The agent then:

1. Opened `https://24b050478.freedev.app/?lang=en` in a new tab of my Chrome.
2. Ran JavaScript in the page that, for KK/RU/EN, clicked each language button and compared every `[data-i18n]` node with `SITE_CONTENT`. It also checked `<html lang>`, the title, the photo alt, the portrait size, the markers, all loaded resources, external links, anchors, cookies and `localStorage`.
3. Fetched `/` to read the response headers, and `/this-page-does-not-exist-123` to check the 404 status and page. One combined attempt was blocked by the extension's privacy filter ("Cookie/query string data"); it re-ran the check returning only yes/no values.
4. Tested the form: empty submit, switching to KK, invalid email. It deliberately did not submit a valid form, because that would open the mail app on my computer.
5. Opened `/` again to test the remembered language, then tried to resize the window to 375×812. The window stayed 1521 px wide (maximised), so it reported the mobile result as not valid.
6. Took screenshots (Kazakh desktop, 404 page), opened `http://…` to test the HTTPS redirect, closed its tab.
7. Added T-18 … T-27 to `tests.csv`, a "Checks on the deployed site" section and defects D-02/D-03 to `04_testing.md`, and updated `06_deployment.md`.

Raw results returned by the page scripts (abridged only where marked `[TRUNCATED]` by the tool):

```json
{"url":"https://24b050478.freedev.app/?lang=en","protocol":"https:","title":"Dias Assat — Computer Systems and Software student at KBTU","charset":"UTF-8","viewport":true,"sections":[],"testids":[],
 "langs":{"kk":{"htmlLang":"kk","untranslated":0,"portrait":"160x160","urlAfter":"?lang=kk"},
          "ru":{"htmlLang":"ru","untranslated":0,"portrait":"160x160","urlAfter":"?lang=ru"},
          "en":{"htmlLang":"en","untranslated":0,"portrait":"160x160","urlAfter":"?lang=en"}}, "imgs":[TRUNCATED]}
{"imgs":[true],"insecure":[],"res":["/assets/css/style.css 200","/assets/js/content.js 200","/assets/js/i18n.js 200","/assets/js/main.js 200","/assets/img/dias-assat.webp 200"],"ext":0,"extCount":5,"anchorsBroken":[],"cookies":["__test"],"ls":"en"}
{"status":200,"present":["content-security-policy: yes","x-content-type-options: yes","referrer-policy: yes","x-frame-options: yes","permissions-policy: yes","strict-transport-security: no"],"nfStatus":404,"nfIsOurPage":true}
{"empty":[true,true,true],"kkOk":true,"inv":[false,true,false]}
{"persisted":"ru","search":"?lang=ru","vw":1521,"scroll":{"kk":"1521/1521","ru":"1521/1521","en":"1521/1521"},"menuVisible":false,"navBefore":"block","navOpen":"block","navAfter":"block","langVisible":true}
```

Final chat reply (verbatim):

````markdown
Проверил задеплоенный сайт в твоём Chrome. Почти всё работает, но нашлись два настоящих дефекта.

**PASS на хостинге:**
- HTTPS работает, а `http://` перенаправляется на `https://`.
- Все маркеры на месте: 8/8 `data-section`, 4/4 `data-testid`.
- **KK / RU / EN:** ни одного непереведённого текста, `<html lang>`, title и alt фото меняются, фото остаётся круглым.
- Выбранный язык запоминается.
- Все 5 файлов сайта грузятся по HTTPS с кодом 200.
- Заголовки безопасности из `.htaccess` работают и на InfinityFree.
- Внешние ссылки открываются правильно.
- Форма: ошибки появляются, переводятся и ловят неверный email.
- Несуществующий адрес отдаёт код 404 и нашу страницу 404 на выбранном языке.

**Найдены дефекты:**
- **D-02.** В блоке «Конфиденциальность» написано, что сайт не использует cookies. Но InfinityFree ставит свою cookie `__test` для защиты от ботов. Сейчас это неправдивое утверждение для посетителя.
- **D-03.** В адресе остаётся `?i=1` от проверки InfinityFree, поэтому ссылка выглядит как `/?i=1&lang=ru`.

**Не проверено, и почему:**
- **Отправка валидной формы:** она открыла бы почту на твоём компьютере, поэтому её проверим вручную.
- **Мобильная версия 375 px на хостинге:** окно браузера не уменьшилось, потому что оно развёрнуто. Этот результат я не засчитал. Локально 375 px проходит, а на хостинге проверишь на телефоне.

Обновил `tests.csv` (тесты T-18 … T-27, из них 2 FAIL), `04_testing.md`, `06_deployment.md` и записал этот обмен в `ai/exchange-03.md`. Всё в патче `02-deployed-tests.patch`:
```
git am "$HOME\Downloads\02-deployed-tests.patch"
git push
```

**Дальше debugging (exchange-04).** Пришли промпт:
> Исправь D-02 и D-03. [+ сюда допиши свои правки казахского текста, если есть]

**Параллельно ручной тест:** открой сайт на телефоне или дай другу и пройди 6 шагов из `docs/04_testing.md`. Потом напиши, кто тестировал (имя можно не указывать, например «одногруппник»), на каком телефоне и что он сказал.
````

## Output used

- Test rows T-18 … T-27, the deployed-site section of `04_testing.md`, screenshots `deployed-kk-desktop.jpg` and `deployed-404-kk.jpg`.

## Problems found

- The agent's web fetcher cannot read InfinityFree sites (JavaScript check), so a real browser was needed.
- The 375 px check failed to run on the hosted site (window did not resize). The agent correctly did **not** count it as a pass.
- Two real defects: D-02 (privacy statement vs `__test` cookie) and D-03 (`?i=1` kept in the URL).
- No `Strict-Transport-Security` header: noted for the code review.

## Changes made

No code changes in this exchange; only test records. D-02 and D-03 are fixed in the debugging exchange.

## Verification sources

- The JSON results above, produced by scripts running in the live page.
- Screenshots `docs/evidence/deployed-kk-desktop.jpg`, `deployed-404-kk.jpg`.
- My own check that the site opens on `https://24b050478.freedev.app`.
