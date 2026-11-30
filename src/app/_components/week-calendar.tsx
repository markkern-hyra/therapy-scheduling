import type { CSSProperties } from "react";
import { Card } from "@/components/ui/card";
import type { SlotStatus } from "@/lib/scheduling/status";
import { formatPracticeTime, formatWeekday } from "@/lib/scheduling/time";
import { SlotEvent } from "./slot-event";

type WeekSlot = {
  slot_id: string;
  starts_at: string;
  ends_at: string;
  status: SlotStatus;
  client_name: string | null;
  expires_at: string | null;
};

// Тиждень пн–нд сіткою «день × час» (розклад терапевта, AC-HOLD-30, 31): колонка — день, рядок — час початку слоту, тож
// слоти одного часу стоять в один ряд. Від sm розділи днів і списки — display: contents, а клітинки ставлять себе в
// сітку змінними --col і --row; на вузькому екрані — дні стовпчиком без порожніх днів (без горизонтальної прокрутки).
export function WeekCalendar({ days, today }: { days: { day: string; slots: WeekSlot[] }[]; today: string }) {
  const times = [...new Set(days.flatMap(({ slots }) => slots.map((s) => formatPracticeTime(new Date(s.starts_at)))))].sort();
  const cell = (col: number, row: number) => ({ "--col": col, "--row": row }) as CSSProperties;
  // День без слотів (зазвичай вихідні) — вужча колонка, але не вужча за дату в заголовку: ширина дістається дням зі слотами.
  const columns = days.map(({ slots }) => (slots.length > 0 ? "minmax(0,1fr)" : "minmax(6.5rem,0.6fr)")).join(" ");

  return (
    <Card>
      <div style={{ "--cols": columns } as CSSProperties} className="grid gap-2 sm:[grid-template-columns:var(--cols)]">
        {days.map(({ day, slots }, d) => (
          <section
            key={day}
            aria-labelledby={`day-${day}`}
            className={`flex-col gap-2 sm:contents ${slots.length > 0 ? "flex" : "hidden"}`}
          >
            <h2
              id={`day-${day}`}
              style={cell(d + 1, 1)}
              className={`flex flex-col rounded-sm px-2 py-1 sm:[grid-column:var(--col)] sm:[grid-row:var(--row)] ${day === today ? "bg-primary-soft text-primary" : ""}`}
            >
              <span className="text-xs font-medium text-muted-foreground">
                {formatWeekday(day)}
                {day === today && <span className="sr-only">, today</span>}
              </span>
              <span className="text-sm font-semibold whitespace-nowrap tabular-nums">{day}</span>
            </h2>
            <ul role="list" className="flex flex-col gap-2 sm:contents">
              {slots.map((slot) => {
                const start = formatPracticeTime(new Date(slot.starts_at));
                return (
                  <li
                    key={slot.slot_id}
                    style={cell(d + 1, times.indexOf(start) + 2)}
                    className="sm:[grid-column:var(--col)] sm:[grid-row:var(--row)]"
                  >
                    <SlotEvent
                      status={slot.status}
                      clientName={slot.client_name}
                      expiresAt={slot.expires_at}
                      time={`${start}–${formatPracticeTime(new Date(slot.ends_at))}`}
                      stacked
                    />
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </Card>
  );
}
