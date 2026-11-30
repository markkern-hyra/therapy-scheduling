import type { ComponentProps, ReactNode } from "react";

// Один варіант із кількох (радіокнопка в рамці), для 2–3 варіантів замість Select. Обраний — рамка primary і тло
// primary-soft. Групу обгортає <fieldset> з <legend> — підписом групи; група з помилкою (aria-invalid на fieldset) —
// рамки destructive. На телефоні — h-11 (ціль дотику).
export function Choice({
  children,
  ...props
}: Omit<ComponentProps<"input">, "className" | "type"> & { children: ReactNode }) {
  return (
    <label className="flex h-11 cursor-pointer items-center gap-2 rounded-sm border border-input bg-card px-3 text-sm font-medium text-card-foreground in-aria-invalid:border-destructive has-[:checked]:border-primary has-[:checked]:bg-primary-soft sm:h-10">
      <input {...props} type="radio" className="accent-primary" />
      {children}
    </label>
  );
}
