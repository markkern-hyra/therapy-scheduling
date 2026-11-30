import { TimeIcon } from "@/components/ui/icons";
import { formatPracticeDateTime } from "@/lib/scheduling/time";

// «Held until» утримання — момент створення плюс 24 години за LA (AC-HOLD-02): слоти, розклад і список утримань. Дата
// й час не рвуться всередині; у вузькій колонці тижня час переходить під дату.
export function HeldUntil({ expiresAt }: { expiresAt: string }) {
  const [date, time] = formatPracticeDateTime(new Date(expiresAt)).split(" ");
  return (
    <span className="inline-flex items-start gap-1 text-xs text-muted-foreground tabular-nums">
      <TimeIcon />
      <span>
        Held until <span className="whitespace-nowrap">{date}</span> <span className="whitespace-nowrap">{time}</span>
      </span>
    </span>
  );
}
