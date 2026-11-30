import Link from "next/link";
import { ButtonLink } from "./button";
import { NextIcon, PreviousIcon } from "./icons";

const WEEKDAYS = [
  ["Mo", "Monday"],
  ["Tu", "Tuesday"],
  ["We", "Wednesday"],
  ["Th", "Thursday"],
  ["Fr", "Friday"],
  ["Sa", "Saturday"],
  ["Su", "Sunday"],
];

type Step = { href: string; label: string };

// Календар місяця для вибору дня (як у Calendly): дні — кола; у дні є що обрати (marked, напр. вільний слот) — тоноване
// коло primary-soft і жирне число; обраний — суцільне коло primary і aria-current="page" (посилання на показаний день);
// сьогодні — рамка primary; дні сусідніх місяців приглушені. Назва посилання починається з видимого числа (голосове
// керування), далі — дата, markLabel і «today». Кроки місяцями — з підписом, не лише стрілкою; «Today» — лише коли
// обрано інший день.
export function MonthCalendar({
  label,
  weeks,
  selected,
  today,
  marked,
  markLabel,
  href,
  previous,
  next,
}: {
  label: string;
  weeks: string[][];
  selected: string;
  today: string;
  marked: ReadonlySet<string>;
  markLabel: string;
  href: (day: string) => string;
  previous: Step;
  next: Step;
}) {
  const month = selected.slice(0, 7);
  const labelId = `month-${month}`;
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id={labelId} className="text-base font-semibold whitespace-nowrap">
          {label}
        </h2>
        <nav aria-label="Months" className="flex items-center">
          {selected !== today && (
            <ButtonLink href={href(today)} variant="ghost" size="sm">
              Today
            </ButtonLink>
          )}
          <ButtonLink href={previous.href} variant="ghost" size="sm" aria-label={`Previous month, ${previous.label}`}>
            <PreviousIcon />
            {previous.label}
          </ButtonLink>
          <ButtonLink href={next.href} variant="ghost" size="sm" aria-label={`Next month, ${next.label}`}>
            {next.label}
            <NextIcon />
          </ButtonLink>
        </nav>
      </div>
      {/* На телефоні таблиця заходить на 8px у поля Card: на 390px це 7 × 44px — день стає ціллю дотику 44px. */}
      <div className="-mx-2 sm:mx-0">
        <table aria-labelledby={labelId} className="w-full table-fixed border-collapse text-sm">
          <thead>
            <tr>
              {WEEKDAYS.map(([short, full]) => (
                <th key={short} scope="col" className="pb-1 text-xs font-medium text-muted-foreground">
                  <abbr title={full} className="no-underline">
                    {short}
                  </abbr>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {weeks.map((week) => (
              <tr key={week[0]}>
                {week.map((day) => {
                  const isSelected = day === selected;
                  const isMarked = marked.has(day);
                  // Як у Calendly: день, у якому є що обрати, — тоноване коло й жирне число; обраний — суцільне коло primary.
                  // День сусіднього місяця — без тонованого кола (інакше 1 січня читається як грудневий день), але вільний —
                  // жирним primary: в останній тиждень місяця інакше сітка виглядає порожньою.
                  // Обраний і сьогодні — ще й рамкою: у forced-colors тло й тінь-кільце зникають, а рамка лишається.
                  const tone = isSelected
                    ? "border-2 border-transparent bg-primary font-semibold text-primary-foreground"
                    : !day.startsWith(month)
                      ? isMarked
                        ? "font-semibold text-primary hover:bg-muted"
                        : "text-muted-foreground hover:bg-muted"
                      : isMarked
                        ? "bg-primary-soft font-semibold text-primary hover:bg-primary hover:text-primary-foreground"
                        : "text-card-foreground hover:bg-muted";
                  const ring = day === today && !isSelected ? "border border-primary" : "";
                  return (
                    <td key={day} className="py-1">
                      <Link
                        href={href(day)}
                        aria-current={isSelected ? "page" : undefined}
                        aria-label={[Number(day.slice(8)), day, isMarked && markLabel, day === today && "today"].filter(Boolean).join(", ")}
                        className={`mx-auto grid aspect-square w-full max-w-11 place-items-center rounded-full tabular-nums sm:max-w-12 ${tone} ${ring}`}
                      >
                        {Number(day.slice(8))}
                      </Link>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
