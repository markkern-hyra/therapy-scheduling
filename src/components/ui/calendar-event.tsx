import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

// Слот у календарі (день на /slots, тиждень на /schedule). Вільний — тиха пунктирна рамка на card: відкритий час;
// «Held» і «Confirmed» — тло статусу; «Past» — приглушене тло; selected — обраний вільний слот. Текст — foreground (контраст ≥ 10, DESIGN.md, розділ 2);
// статус завжди ще й словом — бейджем або «Free» усередині. layout: row — частини в рядок (день), stack — одна під одною
// у вузькій колонці тижня.
const VARIANTS = {
  free: "border-dashed border-border bg-card",
  held: "border-transparent bg-status-held",
  confirmed: "border-transparent bg-status-confirmed",
  past: "border-transparent bg-muted",
  // Обраний вільний слот (день на /slots): рамка primary на primary-soft, поруч — дія.
  selected: "border-primary bg-primary-soft",
};

const LAYOUTS = { row: "flex-wrap content-start items-center gap-x-3 gap-y-1", stack: "flex-col items-start gap-1" };

export function CalendarEvent({
  status,
  layout = "row",
  children,
}: {
  status: keyof typeof VARIANTS;
  layout?: keyof typeof LAYOUTS;
  children: ReactNode;
}) {
  return (
    <div
      className={`flex h-full min-w-0 rounded-sm border px-3 py-2 text-sm text-foreground ${LAYOUTS[layout]} ${VARIANTS[status]}`}
    >
      {children}
    </div>
  );
}

// Вільний слот, який можна обрати (день на /slots, як кнопка часу в Calendly): рамка й текст primary, наведення —
// primary-soft. Обраний слот далі — CalendarEvent status="selected" з дією всередині.
export function CalendarEventLink(props: Omit<ComponentProps<typeof Link>, "className">) {
  return (
    <Link
      {...props}
      className="flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-sm border border-primary bg-card px-3 py-2 text-sm font-semibold text-primary hover:bg-primary-soft"
    />
  );
}
