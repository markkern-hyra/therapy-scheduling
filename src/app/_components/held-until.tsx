import { TimeIcon } from "@/components/ui/icons";
import { PracticeDateTime } from "./practice-date-time";

// «Held until» утримання — момент створення плюс 24 години за LA (AC-HOLD-02) у слоті дня й тижня. Дата й час не рвуться
// всередині; у вузькій колонці тижня час переходить під дату. У списку утримань «Held until» — колонка рядка.
export function HeldUntil({ expiresAt }: { expiresAt: string }) {
  return (
    <span className="inline-flex items-start gap-1 text-xs text-muted-foreground tabular-nums">
      <TimeIcon />
      <span>
        Held until <PracticeDateTime at={expiresAt} />
      </span>
    </span>
  );
}
