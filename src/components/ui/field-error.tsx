import type { ReactNode } from "react";
import { AlertIcon } from "./icons";

// Помилка одного поля форми: під полем, текст AC дослівно, з іконкою (як Alert), а поле — з рамкою destructive
// (aria-invalid): помилку видно не лише кольором тексту. Без тексту нічого не показує. Загальні відмови — Alert.
// id зв'язує повідомлення з полем через aria-describedby.
export function FieldError({ id, children }: { id: string; children: ReactNode }) {
  return children ? (
    <p id={id} role="alert" className="flex items-start gap-2 text-sm text-destructive">
      <AlertIcon />
      <span>{children}</span>
    </p>
  ) : null;
}
