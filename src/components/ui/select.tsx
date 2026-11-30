import type { ComponentProps } from "react";

// md — h-10, sm — h-8 від sm; на телефоні обидва — h-11 (44px, ціль дотику), як Button.
const SIZES = { md: "h-11 px-3 text-base sm:h-10", sm: "h-11 px-2 text-sm sm:h-8" };

// Випадний список з тим самим виглядом, що й Input; sm — у рядку таблиці поруч із Button sm.
export function Select({
  size = "md",
  ...props
}: Omit<ComponentProps<"select">, "className" | "size"> & { size?: keyof typeof SIZES }) {
  return (
    <select
      {...props}
      className={`w-full min-w-0 rounded-sm border border-input bg-card text-card-foreground aria-invalid:border-destructive ${SIZES[size]}`}
    />
  );
}
