import { INTAKE_MODEL } from "@/lib/ai/intake-draft";

// Клієнт моделі, якому «відповідає» функція замість мережі: тест бачить кожен надісланий запит, а відповіді — у форматі
// OpenRouter chat completions. Ключ — підставний рядок, справжнього тести не читають.
export type Sent = { url: string; headers: Headers; body: Record<string, unknown> };

export function fakeOpenRouter(respond: (sent: Sent, signal?: AbortSignal | null) => Promise<Response>) {
  const sent: Sent[] = [];
  const fetch = async (url: string | URL | Request, init?: RequestInit) => {
    const request = { url: String(url), headers: new Headers(init?.headers), body: JSON.parse(String(init?.body)) };
    sent.push(request);
    return respond(request, init?.signal);
  };
  // fetch — щоб підставити його й тоді, коли клієнт створює код застосунку (vi.stubGlobal).
  return { client: { apiKey: "test-key", fetch: fetch as typeof globalThis.fetch }, sent, fetch };
}

// Відповідь chat completions з одним повідомленням моделі; model — модель ланцюжка, що відповіла.
export const chatReply = (text: string, finish_reason = "stop", model: string = INTAKE_MODEL) =>
  Response.json({
    id: "gen-test",
    object: "chat.completion",
    model,
    choices: [{ index: 0, message: { role: "assistant", content: text }, finish_reason }],
    usage: { prompt_tokens: 10, completion_tokens: 5, total_tokens: 15 },
  });

export const apiError = (status: number, message: string) =>
  Response.json({ error: { code: status, message } }, { status });

// Факти дорослого клієнта з AC-INTAKE-01 у схемі відповіді моделі.
export const CLIENT_TEN = {
  status: "draft",
  client_name: "Client Ten",
  birth_date: "1990-05-14",
  session_language: "English",
  client_email: "client10@example.test",
  written_by_parent: false,
  guardian_name: null,
  guardian_email: null,
};
