import type { ReactNode } from "react";

// Смуга керування на всю ширину екрана одразу під шапкою (вибір терапевта на /slots): тло card і межа знизу, як у шапки;
// вміст — у тій самій колонці max-w-page, що й сторінка (шапка, main).
export function Toolbar({ children }: { children: ReactNode }) {
  return (
    <div className="border-b border-border bg-card text-card-foreground">
      <div className="mx-auto w-full max-w-page px-6 py-4">{children}</div>
    </div>
  );
}
