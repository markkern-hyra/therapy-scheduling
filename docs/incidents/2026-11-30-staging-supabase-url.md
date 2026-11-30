# Postmortem: staging 20 хвилин не міг з'єднатися з базою через хибну адресу бази в змінній гілки

**Blameless (без пошуку винних):** шукаємо, *що в системі* дозволило помилці статися й дійти до людей, а не *хто*
винен. Тому в тексті немає «хтось помилився»: є «зміна пройшла без перевірки, яка б це помітила».

| | |
|---|---|
| Дата інциденту | 2026-11-30 |
| Автори | черговий розробник; PM перевіряє |
| Статус | чернетка, на розбір PM |
| Серйозність | **SEV3**: лише staging, прод і дані не зачеплено ([матриця PM, docs/operations.md, розділ 2](https://github.com/HryhoriiHaponiukQuitCode/therapy-scheduling-spec/blob/main/docs/operations.md#2-матриця-серйозності-sev13)) |
| Середовище | staging (навчальний дріл; прод, база проду й міграції не чіпали, даних не видаляли) |
| Стенограма розбору агентом | [docs/incidents/2026-11-30-staging-supabase-url-rca.md](2026-11-30-staging-supabase-url-rca.md) |

## Підсумок

Для гілки `staging` у Vercel додали змінну `NEXT_PUBLIC_SUPABASE_URL` з хибною адресою бази: `.com` замість `.co`.
Новий деплой staging зібрався успішно, але не міг з'єднатися з базою. Smoke цього деплою почервонів і через 18 с після
готовності деплою надіслав алерт у Telegram. Розбір агентом у профілі «лише пропонує» назвав причину. Черговий прибрав
змінну й перезібрав staging. Від готовності деплою зі зламаною змінною до зеленого smoke минуло ≈ 20 хв.

## Вплив (мовою користувача)

- На staging сторінка входу відкривалася, але **увійти й працювати з розкладом і картками було неможливо**: застосунок
  не бачив бази. Так тривало з 14:46:55 до 15:07:22 (UTC), ≈ 20 хв.
- Постраждали б лише ті, хто перевіряє реліз на staging (PM, тестові акаунти). Приймання релізу на той час уже
  завершилося, тож людей на staging не було.
- **Прод працював весь час**, дані не втрачено. Інші preview-деплої (гілки PR) працювали.

## Хронологія

Час — UTC. Кожен рядок з джерелом доказу.

| Час | Подія | Доказ |
|---|---|---|
| 14:26 | `staging` підтягнуто до `main` (`141da6a`, PR #65) | `git push origin main:staging` |
| 14:32:09 | Останній зелений smoke staging: `supabaseRef` = ref staging, `db` = `ok`. Це норма для порівняння | [run 46440035485](https://github.com/markkern-hyra/therapy-scheduling/actions/runs/46440035485) |
| між 14:32:09 і 14:45:08 (точно невідомо) | **Зміна, що зламала:** змінна `NEXT_PUBLIC_SUPABASE_URL` для Preview, гілка `staging` (перекриває загальну змінну Preview), з хибним доменом. Vercel час збереження змінної не журналює: нижня межа — останній зелений smoke (14:32:09), верхня — старт деплою зі зміненою змінною (14:45:08) | Vercel → Environment Variables (значення не наводимо); статус Vercel `pending` о 14:45:08 ([run 46442446011](https://github.com/markkern-hyra/therapy-scheduling/actions/runs/46442446011)) |
| 14:45:08 | Почався новий деплой staging на тому самому коміті `141da6a` (Create Deployment) | статус Vercel на коміті `141da6a` |
| 14:46:55 | Деплой `therapy-scheduling-2k5gar9x2-…` готовий | статус Vercel `success` ([run 46442785086](https://github.com/markkern-hyra/therapy-scheduling/actions/runs/46442785086)) |
| 14:46:58 | Подія Vercel `vercel.deployment.success` → smoke job `deploy` для гілки `staging` | [run 46442794637](https://github.com/markkern-hyra/therapy-scheduling/actions/runs/46442794637) |
| 14:47:04 | `/api/health` staging: HTTP 503, `"supabaseRef":null`, `"db":"down"`, `"reason":"status-0"` | журнал smoke того самого прогону; незалежна перевірка `curl` о 14:47:04 |
| **14:47:13** | **Сигнал і алерт:** smoke червоний, «ЧЕРВОНИЙ SMOKE» надіслано в Telegram-групу алертів (черговий розробник і PM) | крок «Алерт людині в Telegram» прогону 46442794637: `success`, «Алерт надіслано в Telegram.» |
| ≈ 15:00 | Розбір агентом у профілі «лише пропонує» (Claude Code, `--permission-mode plan`) | [стенограма](2026-11-30-staging-supabase-url-rca.md) |
| 15:04 | Агент назвав причину (впевненість 90%) і два варіанти виправлення; стенограму збережено (`/export`) | стенограма, розділ «Найімовірніша причина» |
| ≈ 15:05 | **Виправлення (людина):** змінну гілки `staging` видалено; новий деплой staging (Create Deployment) | статус Vercel `pending` о 15:05:36 ([run 46446275439](https://github.com/markkern-hyra/therapy-scheduling/actions/runs/46446275439)) |
| 15:07:22 | Деплой з виправленням готовий | статус Vercel `success` ([run 46446618645](https://github.com/markkern-hyra/therapy-scheduling/actions/runs/46446618645)) |
| **15:07:24** | **Smoke зелений, інцидент закрито:** `supabaseRef` = ref staging, `db` = `ok` | [run 46446624085](https://github.com/markkern-hyra/therapy-scheduling/actions/runs/46446624085) |

## Виявлення

- **Сигнал:** червоний smoke job `deploy` на подію Vercel `vercel.deployment.success` і алерт у Telegram (`if: failure()`).
- **Час до виявлення:** від готовності зламаного деплою (14:46:55) до алерту (14:47:13) — **18 с** (підтверджено
  подіями GitHub). Від зміни змінної — **невідомо**: Vercel час збереження змінної не журналює, відомі лише межі
  (14:32:09–14:45:08). Сама зміна на користувачів не впливає, доки не зібрано новий деплой: `NEXT_PUBLIC_*`
  вбудовуються лише під час збірки, тож зламаний стан почався з готовністю деплою о 14:46:55.
- **Час до відновлення:** від алерту (14:47:13) до зеленого smoke (15:07:24) — **≈ 20 хв**. З них ≈ 13 хв — розбір
  агентом і експорт стенограми, яких вимагає дріл. Саме виправлення зайняло ≈ 2 хв.
- **Без сигналу** ми б нічого не помітили до скарги людини: деплой у Vercel був «Ready», а сторінка входу
  відкривалася.

## Першопричина

| Твердження | Доказ |
|---|---|
| Код не змінювався: зелений і червоний деплої на одному коміті `141da6a` | `head_sha` обох прогонів smoke — `141da6ad30f8…` (стенограма, `gh api …/runs/46440035485` і `…/46442794637`) |
| Новий деплой не знайшов проєкт Supabase в адресі бази: `supabaseRef` став `null` | журнал smoke: зелений — `"supabaseRef":"yyhakjsmjhimjhwqzcku"`, червоний — `"supabaseRef":null` (стенограма, таблиця «Критична знахідка») |
| `supabaseRef` береться з `NEXT_PUBLIC_SUPABASE_URL`: `null` означає, що адреса не має вигляду `https://<ref>.supabase.co` | `src/lib/health.ts` (`supabaseRef`, шаблон `^([a-z0-9]{20})\.supabase\.co$`) |
| Запит до бази за такою адресою не відбувся (мережа): `reason":"status-0"` | журнал smoke, `/api/health` 503 |
| Для гілки `staging` стояла окрема змінна `NEXT_PUBLIC_SUPABASE_URL`, що перекривала загальну змінну Preview | перелік назв змінних Vercel (у промпті розбору; значення не наводимо); після її видалення той самий коміт зелений ([run 46446624085](https://github.com/markkern-hyra/therapy-scheduling/actions/runs/46446624085)) |

**Тригер:** зміна змінної середовища лише для гілки `staging` + новий деплой. Змінні `NEXT_PUBLIC_*` вбудовуються під
час збірки, тож збірка пройшла, а хибну адресу видно лише під час роботи. Жодна перевірка між «змінну збережено» і
«деплой готовий» адресу бази не звіряла.

## Що НЕ було причиною

| Гіпотеза | Як перевірили | Чому відкинули |
|---|---|---|
| Зміна коду | SHA зеленого й червоного прогонів, `git log` між 14:32 і 14:46 | той самий коміт `141da6a`, нових комітів у `main` і `staging` немає |
| База staging на паузі чи впала | зелений smoke 14:32:09 з `db: ok`; поле `supabaseRef` | якби база впала, `supabaseRef` лишився б ref staging (його рахують з адреси, а не з відповіді бази), а `reason` був би `paused` чи `status-5xx`, не `null` і `status-0`; після видалення змінної та сама база одразу відповіла `ok` |
| Інцидент Supabase чи Vercel | стан провайдерів агент у дозволених інструментах не мав («невідомо» в стенограмі); інші деплої того самого часу | preview гілки `task/smoke-db-ref` о 14:54:32 зелений ([run 46444178918](https://github.com/markkern-hyra/therapy-scheduling/actions/runs/46444178918)); прод-smoke о 14:46:55 зелений — Vercel і Supabase працювали |
| Зламано змінну для всіх Preview | той самий preview гілки `task/smoke-db-ref` | він брав загальну змінну Preview і ходив у базу staging: зелений |
| Секрет обходу Vercel чи захист деплоїв | журнал smoke: `"bypass":true`, `/login` 200 | захист пройдено, впав лише `/api/health` |
| Прод | job `prod` у прогоні 46442794637 — `skipped`; `/api/health` проду | прод на `f6faf83` з прод-базою весь час `ok` |

## Усунення

- **Зупинили шкоду:** видалили змінну `NEXT_PUBLIC_SUPABASE_URL` для гілки `staging` (лишилася загальна змінна Preview)
  і зробили новий деплой staging. Це варіант A зі стенограми. Варіант B агента («Instant Rollback») для preview не
  підходить: Instant Rollback у Vercel — лише для проду.
- **Виправили причину:** smoke тепер звіряє, у яку базу ходить деплой (дія 1 нижче, [#69](https://github.com/markkern-hyra/therapy-scheduling/pull/69)).

## Що спрацювало, що ні, де пощастило

- **Спрацювало:**
  - smoke на кожен деплой (`repository_dispatch`) зловив збій за 18 с;
  - алерт дійшов у групу з PM;
  - поле `supabaseRef` у `/api/health` одразу відрізнило «хибна адреса» від «база впала»;
  - агент лише читав і правильно назвав причину без доступу до значень змінних.
- **Не спрацювало:**
  - MCP Vercel відповів 403: потрібна авторизація команди `mkernytskyi-8489s-projects`, а `authorize_team_access` у
    профілі заборонено. Агент перейшов на `npx vercel list` і прогони smoke. Журналів виконання Vercel він не
    читав, хоча промпт просив;
  - підказка smoke була розмита: «Supabase недоступний чи NEXT_PUBLIC_SUPABASE_URL у Vercel не той?» — питання, а не
    відповідь, хоча `/api/health` уже показував `supabaseRef: null`;
  - Vercel не журналює, коли змінили змінну, тож час зміни відомий лише в межах 14:32:09–14:45:08.
- **Пощастило:** це staging. І змінна вела в нікуди. Якби вона вела в **прод-базу** з правильним ключем, `db` був
  би `ok`, і smoke лишився б зеленим, а staging писав би в прод-дані. Цю прогалину закриває дія 1.

## Дії

| Дія | Власник | Перевірка, якою вона стала | Посилання |
|---|---|---|---|
| 1. Smoke звіряє `supabaseRef` деплою з очікуваним ref середовища (preview і staging — `SUPABASE_STAGING_REF`, прод — `SUPABASE_PROD_REF`) і прямо називає `NEXT_PUBLIC_SUPABASE_URL`: «supabaseRef порожній — …не адреса проєкту Supabase» чи «деплой ходить у базу <ref>, а очікувалась <ref>» | черговий розробник | `scripts/smoke.mjs` (`EXPECT_SUPABASE_REF`), обидва jobs `.github/workflows/smoke.yml`; тест `tests/scripts/smoke.test.ts` (зокрема «staging на прод-базі» — червоний). Перевірено на живому зламаному деплої дрілу | [#69](https://github.com/markkern-hyra/therapy-scheduling/pull/69), злито `2e8a52f`; перший прод-smoke з перевіркою — [run 46453995512](https://github.com/markkern-hyra/therapy-scheduling/actions/runs/46453995512) (зелений, `EXPECT_SUPABASE_REF` = прод-ref) |
| 2. Перед розбором — доступ MCP Vercel до команди: `/mcp` → vercel з потрібним scope або адреса з `vercel mcp --project` | черговий розробник | `docs/runbook.md`, розділ 7 | цей PR |
| 3. Розділ runbook «Червоний smoke о 2-й ночі» — рядок таблиці для `supabaseRef порожній / інший ref`: куди дивитися (змінні гілки в Vercel) | черговий розробник | `docs/runbook.md`, розділ 1 | цей PR |

## Додатки

- Знімок групи алертів у Telegram (без токена й chat id): «ПОМИЛКА СЕРВЕРА» з перевірки трекера помилок о 14:08 UTC
  і «ЧЕРВОНИЙ SMOKE» цього дрілу о 14:47 UTC (16:08 і 16:47 за Києвом) — [docs/img/telegram-errors.png](../img/telegram-errors.png).
- Червоний smoke ([run 46442794637](https://github.com/markkern-hyra/therapy-scheduling/actions/runs/46442794637)):
  ```
  {"base":"https://therapy-scheduling-2k5gar9x2-mkernytskyi-8489s-projects.vercel.app","target":"deploy","bypass":true,"root":307,"login":200,"health":{"status":503,"ok":false,"sha":"141da6ad30f8dbd3b9a5c317050cbcbdc84550d1","env":"preview","appEnv":"staging","supabaseRef":null,"db":"down","reason":"status-0"}}
  ::error::"/api/health": HTTP 503, db=down (status-0) — Supabase недоступний чи NEXT_PUBLIC_SUPABASE_URL у Vercel не той?
  ```
- Те саме з перевіркою з дії 1 (локальний запуск `scripts/smoke.mjs` проти того самого зламаного деплою):
  ```
  ::error::"/api/health": supabaseRef порожній — NEXT_PUBLIC_SUPABASE_URL цього середовища у Vercel не адреса проєкту Supabase (https://<ref>.supabase.co); значення не друкуємо
  ```
