import type { ReactNode } from "react";
import { CalendarEvent } from "@/components/ui/calendar-event";
import type { SlotStatus } from "@/lib/scheduling/status";
import { HeldUntil } from "./held-until";
import { StatusBadge } from "./status-badge";

const EVENTS = { free: "free", Held: "held", Confirmed: "confirmed", Past: "past" } as const;

// Слот у календарі дня (/slots) чи тижня (/schedule): необов'язковий час, клієнт або «Free», «Held until» для «Held» і
// бейдж статусу; children — дія слоту (утримання на /slots); stacked — частини одна під одною (вузька колонка тижня);
// selected — обраний вільний слот.
export function SlotEvent({
  status,
  clientName,
  expiresAt,
  time,
  stacked = false,
  selected = false,
  children,
}: {
  status: SlotStatus;
  clientName?: string | null;
  expiresAt?: string | null;
  time?: string;
  stacked?: boolean;
  selected?: boolean;
  children?: ReactNode;
}) {
  return (
    <CalendarEvent status={selected && status === "free" ? "selected" : EVENTS[status]} layout={stacked ? "stack" : "row"}>
      {time && (
        // У дні на вузькому екрані час — окремим рядком, щоб ім'я клієнта й бейдж не стискались.
        <span className={`font-semibold tabular-nums ${stacked ? "" : "basis-full sm:basis-auto"}`}>{time}</span>
      )}
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        {clientName ? (
          <span className="font-medium break-words">{clientName}</span>
        ) : (
          status === "free" && <span className="text-muted-foreground">Free</span>
        )}
        {status === "Held" && expiresAt && <HeldUntil expiresAt={expiresAt} />}
      </span>
      {status !== "free" && <StatusBadge status={status} />}
      {children}
    </CalendarEvent>
  );
}
