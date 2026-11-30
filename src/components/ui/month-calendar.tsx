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

// Календар місяця для вибору дня: тижні пн–нд, обраний день — тло primary і aria-current="date", сьогодні — рамка
// primary, дні сусідніх місяців приглушені. Крапка під числом — у дні є що зробити (marked, напр. вільний слот); її
// сенс для зчитувача екрана — markLabel у назві посилання. Кроки місяцями — з підписом, не лише стрілкою.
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
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <h2 id="month-label" className="text-base font-semibold whitespace-nowrap">
          {label}
        </h2>
        <nav aria-label="Months" className="flex items-center">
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
      <table aria-labelledby="month-label" className="w-full table-fixed border-collapse text-sm">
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
                const tone = isSelected
                  ? "bg-primary font-semibold text-primary-foreground"
                  : day === today
                    ? "font-semibold text-primary ring-1 ring-inset ring-primary hover:bg-muted"
                    : day.startsWith(month)
                      ? "text-card-foreground hover:bg-muted"
                      : "text-muted-foreground hover:bg-muted";
                return (
                  <td key={day} className="p-1">
                    <Link
                      href={href(day)}
                      aria-current={isSelected ? "date" : undefined}
                      aria-label={[day, isMarked && markLabel, day === today && "today"].filter(Boolean).join(", ")}
                      className={`flex h-8 flex-col items-center justify-center rounded-sm tabular-nums ${tone}`}
                    >
                      {Number(day.slice(8))}
                      <span
                        aria-hidden
                        className={`size-1 rounded-full ${isMarked ? (isSelected ? "bg-primary-foreground" : "bg-primary") : ""}`}
                      />
                    </Link>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
