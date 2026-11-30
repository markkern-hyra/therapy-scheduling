"use client";

import { useEffect } from "react";

// Повідомлення про успіх (?notice=, runAction) — одноразове: прибираємо його з адреси, щойно показали, тож F5 чи відкрите
// згодом посилання не повторюють «…saved.» для того, що могло вже змінитися. Саме повідомлення лишається на екрані до
// наступного переходу; «Назад» показує збережений знімок сторінки цілком — разом із тодішнім статусом.
// Без масиву залежностей: після повторного збереження адреса знову з ?notice=, а компонент той самий.
export function ClearNotice() {
  useEffect(() => {
    const url = new URL(window.location.href);
    if (!url.searchParams.has("notice")) return;
    url.searchParams.delete("notice");
    window.history.replaceState(null, "", url);
  });
  return null;
}
