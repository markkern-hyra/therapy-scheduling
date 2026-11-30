import type { ComponentProps } from "react";

// h-10 (на телефоні h-11) — та сама висота, що й Button md і Select, тож поля й кнопка стоять в один ряд. Поле з
// помилкою (aria-invalid) — рамка destructive: помилку видно не лише текстом під полем.
export function Input(props: Omit<ComponentProps<"input">, "className">) {
  return (
    <input
      {...props}
      className="h-11 w-full min-w-0 rounded-sm border border-input bg-card px-3 text-base text-card-foreground aria-invalid:border-destructive sm:h-10"
    />
  );
}
