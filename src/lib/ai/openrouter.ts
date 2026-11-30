import "server-only"; // помилка збірки, якщо цей файл колись імпортує Client Component
import type { ModelClient } from "./intake-draft";

// Ключ OPENROUTER_API_KEY — власний безкоштовний ключ OpenRouter (ADR 0011; ліміт кредитів 0, лише моделі :free):
// локально — у .env.local, у проді й staging — Vercel → Environment Variables (Production, Preview). НІКОЛИ з префіксом
// NEXT_PUBLIC_: такі значення потрапляють у браузер. Цей файл — єдине місце в src/, що читає ключ (tests/ai-key.test.ts).
// Немає ключа (або лише пробіли) → null: помічник «недоступний» (AC-INTAKE-08), а ручна форма працює далі.
// Без SDK: запит — звичайний fetch у proposeIntakeDraft, тож журналів запиту з текстом звернення немає взагалі.
export function assistantClient(): ModelClient | null {
  const apiKey = process.env.OPENROUTER_API_KEY?.trim();
  return apiKey ? { apiKey } : null;
}
