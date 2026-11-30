// Календарі слотів: тиждень терапевта сіткою «день × час» (/schedule) і місяць для вибору дня (/slots). Рендер на сервері,
// як перший показ сторінки.
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { WeekCalendar } from "@/app/_components/week-calendar";
import { MonthCalendar } from "@/components/ui/month-calendar";
import { practiceMonth, shiftPracticeDay } from "@/lib/scheduling/time";

const slot = (id: string, startsAt: string, status: "free" | "Held", client: string | null = null) => ({
  slot_id: id,
  starts_at: startsAt,
  ends_at: new Date(Date.parse(startsAt) + 3_600_000).toISOString(),
  status,
  client_name: client,
  expires_at: status === "Held" ? "2026-11-03T18:00:00.000Z" : null,
});

describe("тиждень терапевта календарем", () => {
  it("AC-HOLD-30: сім днів пн–нд по порядку, слот — у колонці свого дня й рядку свого часу", () => {
    const monday = "2026-11-02";
    const days = Array.from({ length: 7 }, (_, i) => shiftPracticeDay(monday, i)).map((day) => ({ day, slots: [] as ReturnType<typeof slot>[] }));
    // LA — UTC−8: 09:00 = 17:00Z, 10:00 = 18:00Z.
    days[0].slots = [slot("a", "2026-11-02T17:00:00.000Z", "free")];
    days[1].slots = [slot("b", "2026-11-03T18:00:00.000Z", "Held", "Client One")];
    const html = renderToStaticMarkup(createElement(WeekCalendar, { days, today: "2026-11-04" }));

    const headings = [...html.matchAll(/<h2 id="day-(\d{4}-\d{2}-\d{2})"/g)].map((m) => m[1]);
    expect(headings).toEqual(["2026-11-02", "2026-11-03", "2026-11-04", "2026-11-05", "2026-11-06", "2026-11-07", "2026-11-08"]);
    // Рядок 1 — заголовки днів, далі час: 09:00 — рядок 2, 10:00 — рядок 3.
    expect(html).toMatch(/<li style="--col:1;--row:2"[^>]*>.*?09:00–10:00.*?Free/);
    expect(html).toMatch(/<li style="--col:2;--row:3"[^>]*>.*?10:00–11:00.*?Client One.*?Held until.*?Held/);
  });
});

describe("місяць для вибору дня", () => {
  it("обраний день — aria-current=page, назва дня — видиме число й дата, вільний день і сьогодні названо, кроки місяцями з підписом", () => {
    const month = practiceMonth("2026-12-01");
    const html = renderToStaticMarkup(
      createElement(MonthCalendar, {
        label: month.label,
        weeks: month.weeks,
        selected: "2026-12-01",
        today: "2026-11-30",
        marked: new Set(["2026-12-02"]),
        markLabel: "free slots",
        href: (day: string) => `/slots?day=${day}`,
        previous: { href: "/slots?day=2026-11-01", label: "Nov" },
        next: { href: "/slots?day=2027-01-01", label: "Jan" },
      }),
    );
    // Назва посилання (aria-label) починається з видимого числа, далі — дата, «free slots», «today».
    expect(html).toMatch(/<a aria-current="page" aria-label="1, 2026-12-01"[^>]*href="\/slots\?day=2026-12-01"[^>]*>1<\/a>/);
    expect(html.match(/aria-current=/g)).toHaveLength(1);
    expect(html).toMatch(/aria-label="2, 2026-12-02, free slots"[^>]*>2<\/a>/);
    expect(html).toMatch(/aria-label="30, 2026-11-30, today"[^>]*>30<\/a>/);
    expect(html).toMatch(/aria-label="Next month, Jan"[^>]*>.*?Jan/);
  });

  it("«Today» у заголовку місяця веде на сьогодні — лише коли обрано інший день", () => {
    const month = practiceMonth("2026-12-01");
    const render = (selected: string) =>
      renderToStaticMarkup(
        createElement(MonthCalendar, {
          label: month.label,
          weeks: month.weeks,
          selected,
          today: "2026-11-30",
          marked: new Set<string>(),
          markLabel: "free slots",
          href: (day: string) => `/slots?day=${day}`,
          previous: { href: "/slots?day=2026-11-01", label: "Nov" },
          next: { href: "/slots?day=2027-01-01", label: "Jan" },
        }),
      );
    expect(render("2026-12-01")).toMatch(/<a [^>]*href="\/slots\?day=2026-11-30"[^>]*>Today<\/a>/);
    expect(render("2026-11-30")).not.toMatch(/>Today</);
  });
});
