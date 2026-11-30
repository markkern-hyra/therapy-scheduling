// Заголовок дня в календарі тижня: день тижня й дата «РРРР-ММ-ДД»; сьогодні — тло primary-soft, текст primary і «today»
// для зчитувача екрана.
export function DayHeading({ id, weekday, date, today }: { id: string; weekday: string; date: string; today: boolean }) {
  return (
    <h2 id={id} className={`flex flex-col rounded-sm px-2 py-1 ${today ? "bg-primary-soft text-primary" : ""}`}>
      <span className="text-xs font-medium text-muted-foreground">
        {weekday}
        {today && <span className="sr-only">, today</span>}
      </span>
      <span className="text-sm font-semibold whitespace-nowrap tabular-nums">{date}</span>
    </h2>
  );
}
