import type { CSSProperties } from "react";
import { Card } from "@/components/ui/card";
import { DayHeading } from "@/components/ui/day-heading";
import type { SlotStatus } from "@/lib/scheduling/status";
import { formatPracticeTime, formatWeekday } from "@/lib/scheduling/time";
import { SlotEvent } from "./slot-event";

type WeekSlot = {
  slot_id: string;
  starts_at: string;
  ends_at: string;
  status: SlotStatus;
  client_name: string | null;
  // Лише свій клієнт (картку видно, private.is_own_client): тоді ім'я — посилання на картку.
  client_id?: string | null;
  expires_at: string | null;
};

// Тиждень пн–нд сіткою «день × час» (розклад терапевта, AC-HOLD-30, 31): колонка — день, рядок — час початку слоту, тож
// слоти одного часу стоять в один ряд. Від lg (на вужчому екрані колонка тижня не вміщує бейдж і дату) обгортки днів і
// списки — display: contents, а клітинки ставлять себе в сітку змінними --col і --row; вужче — дні стовпчиком без
// порожніх днів (без горизонтальної прокрутки).
export function WeekCalendar({ days, today }: { days: { day: string; slots: WeekSlot[] }[]; today: string }) {
  const times = [...new Set(days.flatMap(({ slots }) => slots.map((s) => formatPracticeTime(new Date(s.starts_at)))))].sort();
  const cell = (col: number, row: number) => ({ "--col": col, "--row": row }) as CSSProperties;
  // День без слотів (зазвичай вихідні) — вужча колонка, але не вужча за дату в заголовку: ширина дістається дням зі слотами.
  const columns = days.map(({ slots }) => (slots.length > 0 ? "minmax(0,1fr)" : "minmax(6.5rem,0.6fr)")).join(" ");

  return (
    <Card>
      <div style={{ "--cols": columns } as CSSProperties} className="grid gap-2 lg:[grid-template-columns:var(--cols)]">
        {days.map(({ day, slots }, d) => (
          <div key={day} className={`flex-col gap-2 lg:contents ${slots.length > 0 ? "flex" : "hidden"}`}>
            <div style={cell(d + 1, 1)} className="lg:[grid-column:var(--col)] lg:[grid-row:var(--row)]">
              <DayHeading id={`day-${day}`} weekday={formatWeekday(day)} date={day} today={day === today} />
            </div>
            {slots.length > 0 && (
              <ul role="list" aria-labelledby={`day-${day}`} className="flex flex-col gap-2 lg:contents">
                {slots.map((slot) => {
                  const start = formatPracticeTime(new Date(slot.starts_at));
                  return (
                    <li
                      key={slot.slot_id}
                      style={cell(d + 1, times.indexOf(start) + 2)}
                      className="lg:[grid-column:var(--col)] lg:[grid-row:var(--row)]"
                    >
                      <SlotEvent
                        status={slot.status}
                        clientName={slot.client_name}
                        clientHref={slot.client_id ? `/clients/${slot.client_id}` : undefined}
                        expiresAt={slot.expires_at}
                        time={`${start}–${formatPracticeTime(new Date(slot.ends_at))}`}
                        stacked
                      />
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        ))}
      </div>
    </Card>
  );
}
