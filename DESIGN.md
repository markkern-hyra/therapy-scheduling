# Дизайн-система: Therapy Scheduling

- **Джерело:** артефакт Claude Design (Design System) «Therapy Scheduling» — https://claude.ai/artifact/LmSdGitY1aeGTpppnvrLb6
  (приватний; `project/README.md` — бренд-бук, `project/tokens.json` — токени; знімок — в описі PR дизайн-системи);
  теплий спокійний напрям — аудит дизайну https://claude.ai/artifact/PN4bLEFMwYZ3AkjUPedMMj (приватний; рішення людини:
  шрифт A, пісочний «Held»; розклад списком по днях — замінено календарем, ADR 0011)
- **Вхід від PM:** розділ «Вигляд і тон» у `requirements/product.md` (знімок 2026-10-26)
- **Код:** токени — `src/app/globals.css`; компоненти — `src/components/ui/` (власні, на токенах; ADR 0005);
  перевірка — `npm run check:design`
- **Рішення:** `docs/decisions/0005-design-system-semantic-tokens.md` (замінює ADR 0004);
  `docs/decisions/0008-warm-design-direction.md` (теплий напрям, доповнює 0005);
  `docs/decisions/0011-calendar-views-and-wide-layouts.md` (слоти й розклад календарем, вхід і нова картка на всю ширину)

## 1. Огляд

Внутрішній вебзастосунок однієї практики психотерапії для адміністраторів, планувальників і терапевтів; працюють за
робочим столом, щодня, між сеансами й дзвінками. Тон — теплий, спокійний, стриманий (PM: «інтерфейс не має
відволікати»): теплі нейтральні замість холодних сірих, білі поверхні з м'якою тінню на світлому теплому тлі, один
приглушений шавлієво-бірюзовий акцент для головних дій, червоний — лише для помилок. Стримані лінійні іконки — завжди з
підписом; декору, яскравих кольорів і емодзі немає. Щільність середня: розклад і списки компактні, форми просторі.
Інтерфейс англійською, коротко й ввічливо: повідомлення кажуть, що сталося і що робити далі. Дві теми — світла й
темна — за налаштуванням системи (`prefers-color-scheme`), без перемикача.

## 2. Кольори

Семантичні токени з іменами shadcn/ui, значення — OKLCH. Нейтральні мають теплий відтінок 60–80° і низьку
насиченість, акцент — 172°. `background` — тло сторінки, `card` — поверхні над ним (картки, списки, поля, шапка). У
сторінках — лише утиліти з колонки «Клас», ніколи hex, `bg-[#…]` чи сирі палітри (`zinc-500`, `bg-white`).

| Токен | Для чого | Світла | Темна | Клас |
|---|---|---|---|---|
| `background` / `foreground` | тло сторінки й основний текст | `oklch(0.977 0.004 75)` / `oklch(0.255 0.012 60)` | `oklch(0.175 0.006 70)` / `oklch(0.95 0.006 80)` | `bg-background`, `text-foreground` |
| `card` / `card-foreground` | поверхні: картки, списки, поля, шапка | `oklch(1 0 0)` / `oklch(0.255 0.012 60)` | `oklch(0.215 0.007 70)` / `oklch(0.95 0.006 80)` | `bg-card`, `text-card-foreground` |
| `primary` / `primary-foreground` | основна дія (одна на екран), посилання, знак продукту | `oklch(0.5 0.08 172)` / `oklch(0.985 0.003 90)` | `oklch(0.77 0.09 170)` / `oklch(0.2 0.03 175)` | `bg-primary`, `text-primary-foreground`, `text-primary` |
| `primary-hover` | тло головної кнопки при наведенні | `oklch(0.45 0.075 172)` | `oklch(0.82 0.08 170)` | `hover:bg-primary-hover` (лише в `Button`) |
| `primary-soft` | м'яке тло акценту: поточний розділ, ініціали, обраний `Choice`, коло іконки `LinkCard`, `Alert success`, панель входу (`FeaturePanel`), сьогодні в тижні (`DayHeading`) | `oklch(0.955 0.025 172)` | `oklch(0.3 0.04 172)` | `bg-primary-soft` (лише в `ui`) |
| `muted` / `muted-foreground` | наведення, нейтральні бейджі, коло порожнього стану; підписи, «Not provided» | `oklch(0.955 0.006 75)` / `oklch(0.47 0.013 60)` | `oklch(0.26 0.008 70)` / `oklch(0.72 0.012 75)` | `bg-muted`, `text-muted-foreground` |
| `destructive` / `destructive-soft` | текст і тло помилки (`Alert`); текст, іконка й рамка поля з помилкою (`FieldError`, `aria-invalid`) | `oklch(0.52 0.17 28)` / `oklch(0.965 0.016 25)` | `oklch(0.72 0.15 25)` / `oklch(0.27 0.04 25)` | `text-destructive`, `bg-destructive-soft` |
| `border` | роздільники, рамки поверхонь | `oklch(0.905 0.007 75)` | `oklch(0.3 0.008 70)` | `border-border`, `divide-border` |
| `input` | межа поля вводу й другорядної кнопки | `oklch(0.64 0.012 70)` | `oklch(0.55 0.012 70)` | `border-input` |
| `ring` | кільце фокусу (у `globals.css`, для всіх елементів) | `oklch(0.5 0.08 172)` | `oklch(0.77 0.09 170)` | — (`:focus-visible`) |
| `status-held` / `status-held-foreground` | статус «Held» — пісочний: чекає підтвердження | `oklch(0.95 0.05 85)` / `oklch(0.45 0.09 65)` | `oklch(0.33 0.05 75)` / `oklch(0.88 0.08 85)` | `bg-status-held`, `text-status-held-foreground` |
| `status-confirmed` / `status-confirmed-foreground` | статус «Confirmed» — бірюзовий, у гамі акценту | `oklch(0.93 0.045 172)` / `oklch(0.38 0.07 172)` | `oklch(0.32 0.05 172)` / `oklch(0.88 0.07 170)` | `bg-status-confirmed`, `text-status-confirmed-foreground` |
| `card-shadow` | м'яка тінь поверхні (двошарова, теплий відтінок; у темній — глибша) | `0 1px 2px oklch(0.25 0.02 60 / 0.05), 0 4px 14px oklch(0.25 0.02 60 / 0.06)` | `0 1px 2px oklch(0 0 0 / 0.3), 0 4px 14px oklch(0 0 0 / 0.25)` | `shadow-card` (лише в `ui`) |

- «Past» і «Expired» — бейдж `muted`; вільний слот — без бейджа, слово «Free» приглушене.
- `secondary`, `accent` і `popover` не заводимо: другорядна кнопка — `border-input bg-card`, тиха — `ghost`
  (наведення `bg-muted`), меню й діалогів немає. З'являться — через розділ 9.
- У темній темі акцент світлий, тому текст на ньому темний (`primary-foreground`); білим його не заміняємо.

### Контраст

Пораховано за WCAG 2.x з OKLCH → sRGB (усі значення в межах sRGB).

| Пара | Світла | Темна | Норма |
|---|---|---|---|
| `foreground` на `background` | 14.8 | 16.4 | ≥ 4.5 |
| `foreground` на `muted` | 13.9 | 13.4 | ≥ 4.5 |
| `card-foreground` на `card` | 15.8 | 15.1 | ≥ 4.5 |
| `muted-foreground` на `background` | 6.4 | 7.6 | ≥ 4.5 |
| `muted-foreground` на `card` | 6.8 | 7.1 | ≥ 4.5 |
| `muted-foreground` на `muted` | 6.0 | 6.3 | ≥ 4.5 |
| `primary` (посилання, назва в `LinkCard`) на `card` | 5.7 | 8.8 | ≥ 4.5 |
| `primary` на `background` | 5.4 | 9.5 | ≥ 4.5 |
| `primary` (поточний розділ, ініціали, вільний день у `MonthCalendar`, вільний час під наведенням) на `primary-soft` | 5.1 | 6.7 | ≥ 4.5 |
| `primary-foreground` на `primary` | 5.5 | 9.0 | ≥ 4.5 |
| `primary-foreground` на `primary-hover` | 6.8 | 10.6 | ≥ 4.5 |
| `destructive` на `destructive-soft` | 5.4 | 5.8 | ≥ 4.5 |
| `destructive` на `card` | 6.0 | 6.6 | ≥ 4.5 |
| `status-held-foreground` на `status-held` | 6.6 | 8.6 | ≥ 4.5 |
| `status-confirmed-foreground` на `status-confirmed` | 8.0 | 8.9 | ≥ 4.5 |
| `input` на `card` | 3.4 | 3.6 | ≥ 3 |
| `input` на `background` | 3.2 | 3.9 | ≥ 3 |
| `ring` на `background` | 5.4 | 9.5 | ≥ 3 |
| `ring` на `card` | 5.7 | 8.8 | ≥ 3 |
| `card-foreground` (підпис обраного `Choice`) на `primary-soft` | 14.0 | 11.6 | ≥ 4.5 |
| `primary` (рамка обраного `Choice`) на `primary-soft` | 5.1 | 6.7 | ≥ 3 |
| `muted-foreground` (опис розділу на панелі входу, день тижня сьогодні) на `primary-soft` | 6.1 | 5.4 | ≥ 4.5 |
| `foreground` (клієнт у слоті «Held») на `status-held` | 13.6 | 10.6 | ≥ 4.5 |
| `muted-foreground` («Held until» у слоті «Held») на `status-held` | 5.9 | 5.0 | ≥ 4.5 |
| `foreground` (клієнт у слоті «Confirmed») на `status-confirmed` | 13.1 | 10.7 | ≥ 4.5 |

## 3. Типографіка

Figtree через `next/font` (`--font-sans`) — теплий гуманістичний гротеск. Окремого моноширинного шрифту немає: дата й
час — табличні цифри Figtree (`tabular-nums`), тож стовпці часу рівні. Дата й час — America/Los_Angeles,
`2026-11-03 14:30`; дата — `2026-11-03`.

| Роль | Клас | Де |
|---|---|---|
| Назва продукту | `text-base font-semibold` + `BrandMark` | шапка, над карткою входу |
| Заголовок сторінки | `text-3xl font-bold tracking-tight` | один `h1` на сторінку (`PageHeader`); у картці входу — `text-2xl font-semibold` («Sign in»), у картці `AuthShell` — `text-lg font-semibold` (повідомлення без ролі); головне речення панелі входу — `p` `text-3xl font-bold tracking-tight` |
| Заголовок розділу | `text-lg font-semibold` | `h2`: заголовок `Card`, заголовок дня на `/slots` |
| Час слоту | `text-sm font-semibold tabular-nums` | «09:00–10:00» у блоці слоту (`SlotEvent`, `CalendarEventLink`) — день і тиждень |
| Основний текст | `text-base` | текст, значення полів, значення `DescriptionList` (`font-medium`) |
| Рядок списку | `text-base` (ім'я — `font-semibold`/`font-medium`) | `ListItem` |
| Повідомлення, допоміжний рядок | `text-sm` | `Alert`, контакт під ім'ям у рядку клієнта |
| Підпис поля, текст кнопки | `text-sm font-medium` / `text-sm font-semibold` | `Label`, `Button` |
| Бейдж, підпис значення в рядку | `text-xs font-semibold` / `text-xs text-muted-foreground` | статус, `dt` у рядку клієнта |
| Підпис, допоміжний текст | `text-sm text-muted-foreground` | підпис під `h1`, порожні стани, `dt`, «Not provided» |
| Дата й час | `tabular-nums` | слоти, «Held until», дата народження |

## 4. Відступи, радіуси, тінь

- Кроки Tailwind `1`, `2`, `3`, `4`, `6`, `8` (4–32px), інших немає (і в пігулці `Badge`: `px-2 py-1 gap-1`). Рядок списку — `px-4 py-3`; між полями форми — `gap-4`; між секціями й бічні поля — `gap-6`, `px-6`; верх і низ сторінки — `py-8`;
  усередині `Card` — `p-6`.
- Висота елементів керування одна: поле, `Select`, `Choice` і кнопка — `h-10` (40px; поле `px-3`, кнопка `px-4`), тож
  поля й кнопка стоять в один ряд (форма картки, вибір клієнта й «Hold» у слоті); у рядку списку й у шапці — `h-8` (`Button` і `Select`
  `size="sm"`, `NavLink`), але лише від `sm`. На телефоні (< 640px) усі вони — `h-11` (44px, ціль дотику; UI/UX-аудит
  2026-11-30), так само посилання назад у `PageHeader`, знак продукту в шапці й вільний слот (`CalendarEventLink`, від `sm`
  — щонайменше `h-10`); ім'я клієнта в рядку `/clients` і в тижні терапевта — розтягнуте посилання (`after:absolute
  after:inset-0`) на весь рядок чи блок слоту.
- Розміри — не відступи, тож кроки вище до них не застосовні: висоти `h-8`/`h-10`/`h-11`, коло аватара й знак продукту
  `size-8`/`size-12`, крапка статусу `size-1.5`, коло іконки `size-10`, вибір клієнта в обраному слоті — на всю ширину блоку, сітка підписів у рядку списку
  (`DescriptionList layout="row"`) `lg:w-md`, статус і дія в рядку `/holds` — `lg:w-48`, плитки `LinkCard` — від `18rem` (`auto-fit`), день місяця — коло на всю
  клітинку, щонайбільше `max-w-11` (від `sm` — `max-w-12`); на телефоні таблиця місяця заходить на 8px (`-mx-2`) у поля
  `Card`, тож на 390px день — 44×44, а на 320px не налазить, колонка дня без слотів у тижні — від `6.5rem` (`0.6fr` проти `1fr`).
- Вміст — одна колонка `max-w-page` (токен `--container-page` у `@theme`, 96rem = 1536px; ADR 0011): на екранах до
  ≈1580px — уся ширина мінус поля `px-6`, ширше — по центру; шапка, смуга й сторінки — та сама колонка. Нова картка від `lg` —
  дві колонки на всю ширину (`2fr`/`3fr`: звернення й форма); `/slots` — смуга `Toolbar` з вибором терапевта на всю ширину
  екрана під шапкою, нижче від `lg` — місяць `3fr` і стовпчик часу дня `1fr`. Вхід від `lg` — дві
  половини екрана (панель продукту на `primary-soft` і форма `max-w-sm`), вужче — лише форма зі знаком; «доступу ще
  немає» — `max-w-sm` (384px) по центру (`AuthShell`).
- Радіуси (`@theme`): `rounded-sm` (8px) — кнопки, поля, `Choice`, пункт навігації, знак продукту, `CalendarEvent`,
  `CalendarEventLink`; `rounded-md` (12px) — `Card`, `List`, `Alert`, `LinkCard`, `EmptyState`; `rounded-full` — бейджі,
  аватари, кола іконок, дні `MonthCalendar`.
- Тінь — лише `shadow-card` на поверхнях (`Card`, `List`, `LinkCard`, `EmptyState`, обраний слот `CalendarEvent selected`), разом із рамкою 1px
  `border`. Кнопки, поля й бейджі — без тіні.
- Вузький екран (< 640px): розділи шапки — другим рядком; аватар у шапці — з `sm`, ім'я й роль видно з `md`, а вужче —
  лише для зчитувача екрана (`sr-only`); рядок списку переносить частини (підписані поля клієнта чи утримання — під ім'ям до `lg`); слот
  дня — час над блоком, дія слоту — на всю ширину; тиждень до `lg` — дні стовпчиком без порожніх днів (вужча колонка тижня не
  вміщує бейдж і дату); на `/slots` у DOM і на телефоні — смуга, день, місяць; панель входу схована;
  горизонтальної прокрутки немає.

## 5. Компоненти й варіанти

Лише з `@/components/ui`. Компоненти не приймають `className`: вигляд — лише через варіанти, щоб сторінка не
перефарбувала компонент. Новий варіант чи компонент — у `src/components/ui` на токенах, з рядком у цій таблиці.

| Компонент | Варіанти | Правило |
|---|---|---|
| `Button` | `primary`, `secondary`, `ghost`; `size`: `md` (h-10), `sm` (h-8 від `sm`); на телефоні обидва h-11 | `primary` — одна основна дія на екран («Create client», «Sign in»); `secondary` — «Show», «Cancel», дії в рядках («Confirm»); «Hold» — `primary` `sm` в обраному слоті `/slots`: показано лише одну таку дію; `ghost` — тихі дії без рамки («Sign out» у шапці, кроки днями; на `/no-access` «Sign out» — `secondary`, бо це єдина дія картки). Під час надсилання — текст стану («Creating…») і `disabled`. У `primary` — прозора рамка: у forced-colors (тло прибрано) кнопка лишається кнопкою |
| `ButtonLink` (у `button.tsx`) | ті самі, що `Button` | перехід, що виглядає як кнопка: «New client» (`primary`), «Cancel», кроки днями «‹ Mon 26 · Wed 28 ›», «Today» (у заголовку `MonthCalendar`, коли обрано інший день), тижнями «Previous week · This week · Next week» (`ghost`, `aria-label` «Previous day, Mon 26» / «Next day, Wed 28»; повна дата — у заголовку дня) |
| `Input` + `Label` | — | `Label` обгортає поле (`<Label>Email<Input … /></Label>`) — зв'язок без `htmlFor`; placeholder не замість підпису; обов'язкові поля — `required`; форма картки — `noValidate` (перевіряє сервер, текст помилки — з AC); поле з помилкою (`aria-invalid`) — рамка `destructive` |
| `Textarea` | — | багаторядкове поле (текст звернення, зріз 4): вигляд `Input` (`border-input bg-card`, `rounded-sm`, `px-3 py-2`), висота — `rows`; `Label` обгортає поле, підказка під ним — `text-sm text-muted-foreground` через `aria-describedby`; межа довжини — `maxLength` |
| `FieldError` | — | помилка одного поля форми: під полем, `text-sm text-destructive`, `AlertIcon` перед текстом (як `Alert`), `role="alert"`, текст дослівно з AC; саме поле — рамка `destructive`, тож помилку видно трьома ознаками; без тексту нічого не показує. Загальні відмови — `Alert` над формою |
| `Select` | `size`: `md` (h-10), `sm` (h-8 від `sm`); на телефоні обидва h-11 | той самий вигляд, що `Input` (і рамка `destructive` з `aria-invalid`); `sm` — у рядку списку поруч із `Button sm` |
| `Choice` | — | радіокнопка в рамці для 2–3 варіантів замість `Select` («Adult» / «Child»), h-10, на телефоні h-11; групу обгортає `<fieldset>` з `<legend>`; обраний — рамка `primary` і тло `primary-soft`; група з помилкою (`aria-invalid` на `fieldset`) — рамки `destructive` |
| `Card` | `title` | поверхня розділу: `card`, рамка, `shadow-card`, `p-6`; заголовок — `h2` |
| `List` + `ListItem` | — | список рядків на поверхні з роздільниками — клієнти, утримання; `role="list"` (Safari прибирає семантику списку без `list-style`), `aria-labelledby` на заголовок, що його називає; рядок переносить частини на вузькому екрані; `ListItem` — `relative`: ім'я клієнта в рядку — розтягнуте посилання, увесь рядок відкриває картку |
| `CalendarEvent` + `CalendarEventLink` | `status`: `free`, `held`, `confirmed`, `past`, `selected`; `layout`: `row`, `stack` | слот у календарі дня й тижня: вільний — пунктирна рамка `border` на `card`, «Held» / «Confirmed» — тло `status-held` / `status-confirmed`, «Past» — `muted`, `selected` — обраний вільний час: біла картка (`card`) з подвійною рамкою `primary` (рамка + `ring-inset`), `shadow-card` і дія поруч — не `primary-soft`, бо м'ятне тло зливалося з «Confirmed»; текст `foreground`, статус завжди ще й словом (`StatusBadge` чи «Free»); `stack` — частини одна під одною (колонка тижня). `CalendarEventLink` — вільний час, який можна обрати (як кнопка часу в Calendly): рамка й текст `primary`, наведення — `primary-soft`, висота щонайменше h-10, на телефоні h-11; `CalendarEvent` — `relative`: ім'я клієнта в тижні терапевта — розтягнуте посилання на весь блок |
| `MonthCalendar` | — | вибір дня (`/slots`, як у Calendly): `<table>` тижнів пн–нд з `aria-labelledby` на назву місяця (id — від місяця); день — коло-посилання до 44px (`max-w-11`, від `sm` — `max-w-12`; на телефоні таблиця заходить на 8px у поля `Card`), `aria-label` починається з видимого числа, далі дата `РРРР-ММ-ДД`, «free slots», «today»; день із вільним слотом — тло `primary-soft`, текст `primary` і жирне число; обраний — тло `primary`, прозора рамка 2px (видна у forced-colors) і `aria-current="page"`; сьогодні — рамка `primary`; дні сусідніх місяців — `muted-foreground`, а з вільним слотом — жирне `primary` без тла (в останній тиждень місяця інакше сітка виглядає порожньою); у заголовку — «Today» (лише коли обрано інший день) і кроки місяцями «‹ Nov · Jan ›» (`ghost`, `aria-label` «Previous month, Nov») |
| `DayHeading` | — | заголовок дня в тижні (`h2`): день тижня `text-xs muted-foreground` і дата `РРРР-ММ-ДД` (`whitespace-nowrap`); сьогодні — тло `primary-soft`, текст `primary`, «today» для зчитувача |
| `FeaturePanel` | — | панель продукту поруч із формою входу: знак і назва, головне речення `text-3xl font-bold`, розділи з іконкою в колі `card` (без тіні), примітка; тло `primary-soft`; показувати лише від `lg` вирішує сторінка |
| `Toolbar` | — | смуга керування на всю ширину екрана одразу під шапкою: тло `card`, межа знизу `border`, вміст — у колонці `max-w-page`, `py-4`; на `/slots` — «Therapist», «Find client» і «Show» в один ряд від `sm` |
| `PageHeader` | `back`, `leading`, `description`, `actions` | верх кожної сторінки застосунку: шлях назад («‹ Clients», h-8 від `sm`, на телефоні h-11), ведучий аватар (картка клієнта), `h1`, підпис, дії праворуч (головна — одна) |
| `DescriptionList` | `layout`: `card` (типово), `row`; `numeric`, `muted` у пункті | пари «підпис — значення» (`<dl>`): `card` — сіткою 1–3 колонки, дані картки клієнта; `row` — у рядку списку (`/clients`, `/holds`): три рівні колонки `lg:w-md`, підпис `text-xs`, значення `text-sm`, тож значення стоять стовпцями біля дії рядка; дата — `numeric`, відсутнє («Not provided») — `muted` |
| `Badge` | `held`, `confirmed`, `muted` (з крапкою); `neutral` | статус — пігулка з крапкою кольору статусу, завжди зі словом; `neutral` — ознака без статусу (тип клієнта, мова) |
| `Avatar` | `size`: `sm`, `lg` | коло з ініціалами (`initials`) на `primary-soft`; ім'я завжди поруч текстом, саме коло — `aria-hidden` |
| `BrandMark` | — | знак продукту: монограма «TS» на `primary`, `aria-hidden` (назва — поруч текстом) |
| `LinkCard` | — | розділ застосунку плиткою на головній: іконка в колі `primary-soft`, назва (`primary`) і для чого розділ; наведення — межа `input` |
| `EmptyState` | — | порожній список: іконка в колі `muted`, текст AC дослівно |
| `Alert` | `error` (типово), `success` | `error` — `role="alert"`, тло `destructive-soft`, `AlertIcon`; `success` — дію виконано («Insurance status saved.», AC-INS-02): `role="status"`, тло `primary-soft`, текст `card-foreground`, `SavedIcon`; текст дослівно з AC, над формою чи списком |
| `NavLink` | — | пункт шапки з іконкою (h-8 від `sm`, на телефоні h-11); поточний розділ — `aria-current="page"`, тло `primary-soft` і прозора рамка (видна у forced-colors), інші — `muted-foreground`; єдиний клієнтський (`"use client"`) компонент в `ui` — потребує `usePathname` |
| Іконки (`icons.tsx`) | `SlotsIcon`, `ClientsIcon`, `HoldsIcon`, `ScheduleIcon`, `SignOutIcon`, `AddIcon`, `BackIcon`, `PreviousIcon`, `NextIcon`, `AlertIcon`, `SavedIcon`, `TimeIcon`, `ClientIcon` | лінійні іконки `lucide-react`, 16px, товщина 1.9, `aria-hidden`; лише цей набір і завжди поруч із підписом — сенс несе текст |

Компоненти застосунку (`AppNav` — знак і назва, розділи ролі з іконками, аватар з ім'ям і роллю, «Sign out»;
`AuthShell` — «доступу ще немає» (лише знак і назва над карткою); вхід — власний макет сторінки `/login` (`FeaturePanel`
від `lg` і форма з `SubmitButton` «Signing in…»); назва й призначення — `PRODUCT`
у `src/lib/product.ts`; `SlotEvent` — `CalendarEvent` слоту: час, клієнт або «Free», `HeldUntil`, `StatusBadge` і дія
(на `/slots` — лише в обраному вільному слоті: клієнт з фокусом і «Hold»; решта вільних — `CalendarEventLink` з `?slot=`; у тижні
терапевта ім'я свого клієнта — підкреслене посилання на картку, розтягнуте на весь блок слоту); `TherapistSelect` — вибір терапевта на `/slots`: застосовується одразу
(форма смуги — `next/form`), кероване значення без перемонтування (фокус лишається), останній вибір пам'ятає cookie; `ClearNotice` — прибирає `?notice=` з адреси після показу (F5 не повторює
повідомлення про успіх); `HeldUntil` — «Held until <дата> <час>» з `TimeIcon` (дата й час не рвуться всередині); `PracticeDateTime` — дата й час,
що не рвуться всередині (`HeldUntil`, колонки «Slot» і «Held until» на `/holds`); `WeekCalendar` — тиждень
пн–нд сіткою «день × час» у `Card`: від `lg` обгортки днів і списки — `display: contents`, клітинки стають у сітку
змінними `--col`/`--row`; `ErrorMessage`; `StatusBadge`, що перетворює статус на варіант `Badge`;
`ClientCardForm`; `NewClientForm` — поле звернення в `Card` «Draft from a client's request» над `ClientCardForm`,
кнопка `secondary` «Draft card» (головна дія лишається «Create client»), повідомлення чернетки — `Alert` під полем
звернення (між ним і формою в порядку Tab); від `lg` — звернення ліворуч, форма картки праворуч;
`InsuranceCard` — рядок «Insurance: <статус>» і для admin та scheduler позначка трьома `Choice`; `SubmitButton` — кнопка серверної форми зі станом надсилання) — у `src/app/_components/` і складаються з компонентів `ui` без власних кольорів.

## 6. Стани

Тексти — дослівно з AC PM. Рядки з AC-CARD — зріз 2 (вимога PM Sofiia-pm/therapy-scheduling-spec#19), задачі 1.1 і
2.1 `impl-client-cards`.

| Стан | Як виглядає | Приклад тексту |
|---|---|---|
| Порожній список | `EmptyState` замість списку: іконка в колі й одне-два речення | «No clients yet. Clients appear here when a scheduler holds a slot with you.» (AC-CARD-09) |
| Немає вільних слотів | `text-sm text-muted-foreground` над списком дня | «No free slots on this day.» (AC-HOLD-24) |
| Неочікувана помилка | `src/app/error.tsx`: `Alert` і «Try again» (`retry` перечитує сторінку — видно, чи дія записалась), напр. зв'язок обірвався під час «Hold» | «Something went wrong. Try again.» |
| Немає сторінки | `src/app/not-found.tsx`: шапка застосунку, `PageHeader` і `ButtonLink` «Home» (`secondary`) на головну | «404», «This page could not be found.» (текст стандартної сторінки Next) |
| Помилка дії | `Alert` над формою; введене лишається у формі, запису немає | «A client with these details already exists.» (AC-CARD-13), «This slot is no longer available.» (AC-HOLD-03) |
| Помилки полів форми | `FieldError` з іконкою під кожним полем, поле — рамка `destructive`, одразу всі (текст пари полів опікуна — один раз, під email; ім'я посилається на нього `aria-describedby`); введене лишається у формі, запису немає | «Enter a date of birth that is not in the future.» (AC-CARD-12), «Enter the guardian's name and a valid email.» (AC-CARD-03) |
| Відмова в доступі | сторінка лише з `PageHeader` і `Alert`, без даних | «You don't have access to this client.» (AC-CARD-05), «Only schedulers and admins can create client cards.» (AC-CARD-06) |
| Без ролі | `AuthShell` з повідомленням як `h1`, без навігації й даних | «Your account has no access yet. Contact an administrator.» (AC-CARD-11) |
| Не увійшов | перенаправлення на сторінку входу з `?next=` — після входу назад на запитану сторінку; після хибного пароля email лишається в полі (коротка httpOnly-cookie, не адреса) | — (AC-CARD-07) |
| Завантаження | сторінки рендеряться на сервері; окремого індикатора немає; форма під час надсилання — текст кнопки «Creating…», «Signing in…», «Holding…» | — |
| Успіх | повернення на ту саму сторінку з новим рядком у списку (чи перехід на нову картку); окремого повідомлення немає, крім тих, що є в AC: `Alert variant="success"` над формою — одноразово (`ClearNotice`) і лише поки обрано збережене (інший варіант ховає повідомлення) | «Insurance status saved.» (AC-INS-02) |
| Чернетка з тексту звернення | `Alert` під полем звернення (від `lg` — ліворуч від форми картки): готова — `success`; неповна, відмова, помічник недоступний — `error`; без чернетки форма не змінюється; кнопка під час запиту — «Drafting…» | «Draft ready. Check the fields and create the card.» (AC-INTAKE-01), «The assistant is unavailable right now. Fill in the form manually.» (AC-INTAKE-08) |
| Недоступна дія | кнопку не показуємо (не `disabled`) | — |

## 7. Доступність — мінімум

- `Label` у кожного поля (обгортає поле); помилка форми — `Alert` з `role="alert"`.
- Видимий фокус: суцільне кільце `ring` 2px з відступом 2px на кожному інтерактивному елементі
  (`:focus-visible` у `globals.css`); Tab проходить форму по порядку; поля іншого типу клієнта сховані `display: none`
  і не досяжні Tab.
- Контраст — таблиця в розділі 2, обидві теми.
- Статус ніколи не лише кольором — бейдж завжди зі словом; іконка ніколи не замість підпису (`aria-hidden`).
- Спершу семантичний HTML (`<button>`, `<ul>`, `<label>`, `<dl>`, `<fieldset>`); `aria-*` — там, де HTML бракує.

## 8. Do / Don't

| ✅ Робимо | ❌ Не робимо |
|---|---|
| `bg-primary text-primary-foreground` у `Button` | `bg-zinc-900 text-white`, `bg-[#0f766e]`, `style={{ color: "#…" }}` |
| компоненти з `@/components/ui` | власний `<button className="…">` чи `<ul className="… shadow …">` у сторінці |
| одна `primary`-кнопка на екран | дві головні дії поруч |
| текст статусу + токени статусу | червоний чи зелений бейдж без слова; статус кольором `destructive` |
| `text-muted-foreground` для другорядного | новий відтінок сірого «лише для цієї сторінки» |
| тексти повідомлень дослівно з AC | «Error!», «Oops», вигуки, емодзі |
| іконка з `icons.tsx` поруч із підписом | іконка без підпису; імпорт `lucide-react` у сторінці |
| тінь лише `shadow-card` на поверхнях | `shadow-lg` на кнопці чи бейджі |
| перехід-дія — `ButtonLink` | `<Link className="… bg-primary …">` у сторінці |
| поля й кнопка в одному ряду однієї висоти (`h-10`, на телефоні `h-11`) | кнопка нижча за поле поруч |
| новий токен через розділ 9 | `dark:`-класи на сторінках — темну тему дають токени |

## 9. Як додати токен

1. Опишіть токен у таблиці розділу 2: для чого, значення в обох темах, контраст; те саме — у `tokens.json` артефакту.
2. `src/app/globals.css`: `--<назва>` у `:root` і в `@media (prefers-color-scheme: dark)`.
3. `--color-<назва>: var(--<назва>);` у `@theme inline` → з'являються класи `bg-<назва>`, `text-<назва>`, `border-<назва>`
   (тінь — `--shadow-<назва>` → `shadow-<назва>`).
4. `npm run check:design` і знімок сторінки у світлій і темній темі.

## 10. Перевірка

- `npm run check:design` — жодного hex, довільного кольору, сирої палітри чи кольору в inline style поза
  `src/components/ui` і `globals.css`. CI: `.github/workflows/architecture.yml`, job «Дизайн-система: лише токени».
- Виняток — коментар `design-ok: <причина>` у тому самому рядку; кожен виняток — з реальною причиною. Зараз
  винятків немає.
- Візуально: знімки `/login`, `/` і `/clients` у світлій і темній темі (`docs/img/ws7-before-*`, `docs/img/ws7-after-*`),
  Tab по формі (`docs/img/ws7-after-login-focus-*`), контраст. Темні знімки «до» збігаються зі світлими: до ADR 0005
  темної теми не було (`color-scheme: light`).
- Візуальний цикл: кожна сторінка × роль × світла й темна тема й вузький екран (390px) — Playwright у Chrome проти
  локального Supabase; знахідки й виправлення — в описі PR. Розвиток DS (#18) — `docs/img/ws7-visual-*`; теплий
  напрям — `docs/img/ws7-warm-before-*`, `docs/img/ws7-warm-after-*`; календарі, вхід і нова картка (ADR 0011) —
  `docs/img/ui-before-*`, `docs/img/ui-after-*`.
