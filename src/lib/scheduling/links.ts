// Cookie з останнім обраним терапевтом на /slots: повернення через меню відкриває того самого (ставить TherapistSelect).
export const THERAPIST_COOKIE = "slots_therapist";

// Адреса тижня в розкладі терапевта.
export const scheduleHref = (monday: string) => `/schedule?${new URLSearchParams({ week: monday })}`;

// Адреса дня на сторінці слотів: кроки днями, обраний час (slot) і повернення після «Hold». Порожні параметри не
// потрапляють в адресу.
export function slotsHref(therapist: string | undefined, day: string | undefined, client?: string, slot?: string): string {
  const params = { therapist, day, client, slot };
  return `/slots?${new URLSearchParams(Object.entries(params).filter((entry): entry is [string, string] => Boolean(entry[1])))}`;
}
