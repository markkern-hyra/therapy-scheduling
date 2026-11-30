// Час практики: увесь показ і межі дня — America/Los_Angeles (Припущення PM), без бібліотек дат.
export const PRACTICE_TIME_ZONE = "America/Los_Angeles";

const parts = new Intl.DateTimeFormat("en-CA", {
  timeZone: PRACTICE_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function local(date: Date) {
  const p = Object.fromEntries(parts.formatToParts(date).map(({ type, value }) => [type, value]));
  return { date: `${p.year}-${p.month}-${p.day}`, time: `${p.hour}:${p.minute}` };
}

// «2026-11-03 14:30» — формат PM (24 години).
export function formatPracticeDateTime(date: Date): string {
  const { date: day, time } = local(date);
  return `${day} ${time}`;
}

// «14:30» — лише час слоту, коли день уже обрано.
export function formatPracticeTime(date: Date): string {
  return local(date).time;
}

// Сьогоднішня дата за LA, «РРРР-ММ-ДД».
export function practiceToday(now: Date): string {
  return local(now).date;
}

// Північ дня `day` за LA як момент UTC. Зсув поясу береться в момент `dayT00:00Z` (16:00 чи 17:00 попереднього дня за
// LA); це вірно, бо в США час переходить о 02:00 за місцевим часом — уже після півночі. День переходу триває 23 чи
// 25 годин.
function practiceMidnight(day: string): Date {
  const guess = new Date(`${day}T00:00:00Z`);
  const { date, time } = local(guess);
  const offset = new Date(`${date}T${time}:00Z`).getTime() - guess.getTime();
  return new Date(guess.getTime() - offset);
}

// День з адреси (?day=…, ?week=…) — лише справжня дата «РРРР-ММ-ДД» від 1970 до 9000 року (межа тижня 10000 року не
// доходить до бази); інакше сторінка бере сьогодні.
export function isPracticeDay(value: unknown): value is string {
  return typeof value === "string" && value >= "1970-01-01" && value < "9000-01-01" && isCalendarDate(value);
}

// Справжня календарна дата «РРРР-ММ-ДД» (день з адреси, дата народження у формі й у чернетці картки).
export function isCalendarDate(value: string): boolean {
  // Рік 0000 поле дати браузера не приймає.
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith("0000")) return false;
  const time = Date.parse(`${value}T00:00:00Z`);
  // 2026-02-30 Date «перекочує» на 2026-03-02 — така дата не збігається з собою після перетворення.
  return !Number.isNaN(time) && new Date(time).toISOString().slice(0, 10) === value;
}

// Календарний день за `days` днів від `day` («РРРР-ММ-ДД»): арифметика дат, без годин, тож переходи часу не заважають.
export function shiftPracticeDay(day: string, days: number): string {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

const dayStep = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", weekday: "short", day: "numeric" });

// «Tue 27» — підпис кроку днями на сторінці слотів.
export function formatDayStep(day: string): string {
  const p = Object.fromEntries(dayStep.formatToParts(new Date(`${day}T00:00:00Z`)).map(({ type, value }) => [type, value]));
  return `${p.weekday} ${p.day}`;
}

const weekdayName = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", weekday: "long" });

// «Tuesday» — день тижня в заголовку дня на сторінці слотів.
export function formatWeekday(day: string): string {
  return weekdayName.format(new Date(`${day}T00:00:00Z`));
}

// Межі дня `day` («РРРР-ММ-ДД») за LA: [start, end).
export function practiceDayRange(day: string): { start: Date; end: Date } {
  return { start: practiceMidnight(day), end: practiceMidnight(shiftPracticeDay(day, 1)) };
}

// Тиждень дня `day` за LA: понеділок–неділя, межі [start, end) у UTC (AC-HOLD-30).
export function practiceWeek(day: string): { monday: string; sunday: string; start: Date; end: Date } {
  const weekday = new Date(`${day}T00:00:00Z`).getUTCDay();
  const monday = shiftPracticeDay(day, -((weekday + 6) % 7));
  return {
    monday,
    sunday: shiftPracticeDay(monday, 6),
    start: practiceMidnight(monday),
    end: practiceMidnight(shiftPracticeDay(monday, 7)),
  };
}

const monthName = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", month: "long", year: "numeric" });
const monthShort = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", month: "short" });

// «Nov» — підпис кроку місяцями в календарі слотів.
export function formatMonthShort(day: string): string {
  return monthShort.format(new Date(`${day}T00:00:00Z`));
}

// Місяць дня `day` для календаря слотів: повні тижні пн–нд (з днями сусідніх місяців по краях), межі сітки [start, end)
// за LA і перші числа сусідніх місяців для кроків місяцями.
export function practiceMonth(day: string) {
  const first = `${day.slice(0, 8)}01`;
  const next = new Date(`${first}T00:00:00Z`);
  next.setUTCMonth(next.getUTCMonth() + 1);
  const nextFirst = next.toISOString().slice(0, 10);
  const previous = new Date(`${first}T00:00:00Z`);
  previous.setUTCMonth(previous.getUTCMonth() - 1);

  const weeks: string[][] = [];
  for (let monday = practiceWeek(first).monday; monday < nextFirst; monday = shiftPracticeDay(monday, 7)) {
    weeks.push(Array.from({ length: 7 }, (_, i) => shiftPracticeDay(monday, i)));
  }
  return {
    label: monthName.format(new Date(`${first}T00:00:00Z`)),
    weeks,
    previous: previous.toISOString().slice(0, 10),
    next: nextFirst,
    start: practiceMidnight(weeks[0][0]),
    end: practiceMidnight(shiftPracticeDay(weeks.at(-1)![6], 1)),
  };
}
