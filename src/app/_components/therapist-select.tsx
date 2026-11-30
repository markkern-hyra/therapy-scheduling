"use client";

import { useState, type ComponentProps } from "react";
import { Select } from "@/components/ui/select";
import { THERAPIST_COOKIE } from "@/lib/scheduling/links";

// Терапевт на /slots застосовується одразу, без «Show»: інакше смуга показувала б одного терапевта, а день і «Hold» —
// іншого. Вибір пам'ятає cookie, тож повернення на /slots через меню відкриває того самого терапевта.
// Значення — кероване й іде за терапевтом сторінки (після «Назад» теж), без перемонтування: фокус лишається на полі,
// тож стрілками на клавіатурі терапевтів перебирають по одному, а не Tab-ом після кожного кроку.
export function TherapistSelect({ defaultValue, ...props }: Omit<ComponentProps<typeof Select>, "onChange" | "value">) {
  const [pageValue, setPageValue] = useState(defaultValue);
  const [value, setValue] = useState(defaultValue);
  if (defaultValue !== pageValue) {
    setPageValue(defaultValue);
    setValue(defaultValue);
  }
  return (
    <Select
      {...props}
      value={value}
      onChange={(event) => {
        const { form, value: next } = event.currentTarget;
        setValue(next);
        const secure = window.location.protocol === "https:" ? "; secure" : "";
        document.cookie = `${THERAPIST_COOKIE}=${encodeURIComponent(next)}; path=/slots; max-age=31536000; samesite=lax${secure}`;
        // Обраний час належить попередньому терапевту: не несемо його в адресу нового.
        const slot = form?.elements.namedItem("slot");
        if (slot instanceof HTMLInputElement) slot.disabled = true;
        form?.requestSubmit();
      }}
    />
  );
}
