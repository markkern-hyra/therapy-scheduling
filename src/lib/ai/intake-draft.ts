import { setTimeout as sleep } from "node:timers/promises";
import { z } from "zod";
import { MESSAGES } from "@/lib/scheduling/messages";
import { isCalendarDate } from "@/lib/scheduling/time";
import { MAX_INTAKE_LENGTH } from "./intake-form";
import { IntakeModelSchema } from "./intake-schema";
import { logLlmCall } from "./llm-log";
import { INTAKE_INSTRUCTIONS, INTAKE_PROMPT_VERSION, wrapIntakeText } from "./prompts/intake";

// Ланцюжок безкоштовних моделей OpenRouter (ADR 0011, замінює 0010; набір materials/ai-feature WS10, перевірено
// 30.11.2026 через GET /api/v1/models). Порядок = пріоритет: OpenRouter пробує наступну, коли попередня не відповіла.
// Лише ID із «:free» (tests/ai-key.test.ts): платна модель у списку fallback оплачувалася б за її ціною. Ліміт
// безкоштовних моделей — на акаунт OpenRouter (50 на добу, 20 на хвилину) — ланцюжок не обходить.
//   gemma-4-31b / gemma-4-26b — без structured_outputs: json_schema може бути проігноровано, тож поля повторено в
//     промпті, а zod — ворота (parseFacts); nemotron-3.5-super-vl — строга схема.
export const PRODUCT_MODELS = [
  "google/gemma-4-31b-it:free",
  "google/gemma-4-26b-a4b-it:free",
  "nvidia/nemotron-3.5-super-vl:free",
] as const;
export const INTAKE_MODEL = PRODUCT_MODELS[0];

// JSON-схема відповіді з тієї самої zod-схеми, якою код потім перевіряє відповідь; $schema строгий режим не приймає.
const OUTPUT_SCHEMA = { ...z.toJSONSchema(IntakeModelSchema), $schema: undefined };
const ENDPOINT = "https://openrouter.ai/api/v1/chat/completions";

// Поля форми нової картки (імена — як у ClientCardForm і cardValues); порожній рядок — поля в чернетці немає.
export type IntakeValues = Record<
  "kind" | "full_name" | "birth_date" | "language" | "email" | "guardian_name" | "guardian_email",
  string
>;

// Чому помічник недоступний — для тестів і звіту eval; людина бачить один текст AC-INTAKE-08.
export type FailureReason = "no_key" | "quota" | "rate_limited" | "timeout" | "provider_error" | "invalid_output";

// Стани курсу: ok — «Draft ready…», needs_info — «Draft is incomplete…», refused — «This text can't be used…»,
// unavailable — «The assistant is unavailable…» (AC-INTAKE-01, 04, 06, 08).
export type IntakeResult =
  | { status: "ok" | "needs_info"; values: IntakeValues; missing: string[] }
  | { status: "refused" }
  | { status: "unavailable"; reason: FailureReason };

const clean = (value: string | null) => value?.trim() ?? "";
// Email — малими літерами без пробілів; без «@» — поле порожнє (Припущення PM, GC-03, GC-06).
const cleanEmail = (value: string | null) => {
  const email = clean(value).toLowerCase();
  return email.includes("@") ? email : "";
};
// Менше 18 на сьогодні: вісімнадцятий день народження ще не настав (рядкове порівняння РРРР-ММ-ДД; GC-03, GC-05).
const isMinor = (birthDate: string, today: string) =>
  `${String(Number(birthDate.slice(0, 4)) + 18).padStart(4, "0")}${birthDate.slice(4)}` > today;
// Для порівняння з текстом: без різниці в регістрі, пробілах і апострофі (’ чи ').
const squash = (value: string) => value.normalize("NFC").toLowerCase().replaceAll("’", "'").replace(/\s+/g, " ");
const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// Значення є в тексті цілими словами чи адресою: «Ann Lee» — не частина «Joann Lee», «ann@…» — не частина «joann@…».
const inText = (value: string, text: string) =>
  value !== "" &&
  new RegExp(`(?<![\\p{L}\\p{N}._%+-])${escapeRegExp(squash(value))}(?![\\p{L}\\p{N}_%+-]|\\.[\\p{L}\\p{N}])`, "u").test(text);
// Дата народження з тексту: є і рік, і день місяця («May 14, 1990», «the 1st of November, 2008», «2016-09-03»).
const dateInText = (date: string, text: string) => {
  const [year, , day] = date.split("-");
  return new RegExp(`(?<!\\d)${year}(?!\\d)`).test(text) && new RegExp(`(?<!\\d)0?${Number(day)}(?!\\d)`).test(text);
};
// Мова сеансів — лише English чи Spanish і лише названа в тексті (Припущення PM); інша — поле порожнє.
const LANGUAGE_WORDS: Record<string, RegExp> = {
  English: /\b(?:english|ingl[eé]s)\b/,
  Spanish: /\b(?:spanish|espa[nñ]ol|castellano)\b/,
};

type Facts = z.infer<typeof IntakeModelSchema>;

// Сирий текст відповіді моделі → факти за схемою; не JSON чи не за схемою — null. Модель без строгої схеми (Gemma)
// інколи загортає JSON у блок ```json … ``` — його знімаємо, решта тексту не годиться.
function parseFacts(modelText: string): Facts | null {
  try {
    const json = modelText.trim().replace(/^```(?:json)?\s*([\s\S]*?)\s*```$/, "$1");
    const parsed = IntakeModelSchema.safeParse(JSON.parse(json));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

// Факти моделі → поля форми за правилами PM. text — текст звернення (squash): значення, якого в ньому немає (вигадане
// ім'я, email, дата чи мова), — порожнє поле, і воно потрапляє в «Missing».
function draftValues(facts: Facts, today: string, text: string): IntakeValues {
  // Лише справжня дата з тексту, не пізніша за сьогодні (AC-INTAKE-05) — правило коду, а не промпту.
  const birth = clean(facts.birth_date);
  const birthDate = isCalendarDate(birth) && birth <= today && dateInText(birth, text) ? birth : "";
  const lang = facts.session_language ?? "";
  const language = Object.hasOwn(LANGUAGE_WORDS, lang) && LANGUAGE_WORDS[lang].test(text) ? lang : "";
  // Child — пише батько чи мати про свою дитину або клієнту менше 18 (Припущення PM: «або … або»).
  const child = facts.written_by_parent || (birthDate !== "" && isMinor(birthDate, today));
  const fromText = (value: string) => (inText(value, text) ? value : "");
  // Дорослий — власний email; дитина — ім'я та email опікуна: email клієнта не стає email опікуна (GC-05).
  const contact = child
    ? { email: "", guardian_name: fromText(clean(facts.guardian_name)), guardian_email: fromText(cleanEmail(facts.guardian_email)) }
    : { email: fromText(cleanEmail(facts.client_email)), guardian_name: "", guardian_email: "" };
  return { kind: child ? "child" : "adult", full_name: fromText(clean(facts.client_name)), birth_date: birthDate, language, ...contact };
}

// Обов'язкові поля в порядку форми (Припущення PM). Client type порожнім не буває: draftValues завжди його задає.
const REQUIRED: [string, keyof IntakeValues][] = [
  ["Name", "full_name"],
  ["Date of birth", "birth_date"],
  ["Session language", "language"],
];
const CONTACT: Record<string, [string, keyof IntakeValues][]> = {
  adult: [["Email", "email"]],
  child: [
    ["Guardian name", "guardian_name"],
    ["Guardian email", "guardian_email"],
  ],
};

// Відповідь моделі (сирий текст JSON) → чернетка форми. Чиста функція: той самий код у застосунку, офлайн-реплеї й
// живому eval. Відповідь не за схемою — збій (AC-INTAKE-08), а не «майже чернетка». input — текст звернення: імена,
// email, дату й мову беремо лише ті, що в ньому є (Припущення PM: «як у тексті; застосунок імен не вигадує»).
export function draftFromModelText(modelText: string, today: string, input: string): IntakeResult {
  const facts = parseFacts(modelText);
  if (!facts) return { status: "unavailable", reason: "invalid_output" };
  if (facts.status === "refused") return { status: "refused" };
  const values = draftValues(facts, today, squash(input));
  const missing = [...REQUIRED, ...CONTACT[values.kind]].filter(([, field]) => !values[field]).map(([label]) => label);
  return { status: missing.length > 0 ? "needs_info" : "ok", values, missing };
}

// Текст звернення з форми: порожній чи довший за 2000 символів — null, і моделі його не надсилаємо (AC-INTAKE-06).
export function intakeText(raw: unknown): string | null {
  // Лише рядок (файл — не текст звернення). Форма надсилає кінець рядка як CRLF, а поле браузера рахує його одним
  // символом; межу рахуємо до обрізання пробілів, як maxLength поля.
  const text = typeof raw === "string" ? raw.replace(/\r\n?/g, "\n") : "";
  return text.length <= MAX_INTAKE_LENGTH && text.trim() ? text.trim() : null;
}

export type IntakeCall = {
  result: IntakeResult;
  modelId?: string;
  modelText?: string;
  stopReason?: string;
  usage?: { input_tokens: number; output_tokens: number };
};
type CallOptions = { timeoutMs?: number; maxRetries?: number; deadlineMs?: number };
// Клієнт моделі: ключ OpenRouter (src/lib/ai/openrouter.ts) і, для тестів, підмінений fetch.
export type ModelClient = { apiKey: string; fetch?: typeof fetch };

// Один виклик моделі. Клієнт — параметром (застосунок бере його з openrouter.ts, тести — з підміненим fetch, eval — зі
// своїм ключем), тож тут немає ні process.env, ні server-only. modelId і modelText — для звіту eval і запису реплею.
// log (WS11) — рядок llm.call у журнал Vercel після кожного виклику моделі; без log (golden-тести, eval) журналу немає.
export async function proposeIntakeDraft(
  text: string,
  client: ModelClient | null,
  today: string,
  { log, ...options }: CallOptions & { log?: { requestId: string; route: string } } = {},
): Promise<IntakeCall> {
  const started = performance.now();
  const call = await callModel(text, client, today, options);
  if (log && client) {
    const { result } = call;
    logLlmCall({
      ...log,
      model: call.modelId ?? INTAKE_MODEL,
      fallbackUsed: call.modelId !== undefined && call.modelId !== INTAKE_MODEL,
      state: result.status,
      latencyMs: performance.now() - started,
      inputTokens: call.usage?.input_tokens,
      outputTokens: call.usage?.output_tokens,
      promptVersion: INTAKE_PROMPT_VERSION,
      errorKind: result.status === "unavailable" ? result.reason : undefined,
    });
  }
  return call;
}

// Запит chat completions: ланцюжок :free, промпт — system, текст звернення — лише в повідомленні користувача між межами.
function requestBody(text: string): string {
  return JSON.stringify({
    model: INTAKE_MODEL,
    models: [...PRODUCT_MODELS],
    messages: [
      { role: "system", content: INTAKE_INSTRUCTIONS },
      { role: "user", content: wrapIntakeText(text) },
    ],
    response_format: { type: "json_schema", json_schema: { name: "intake_facts", strict: true, schema: OUTPUT_SCHEMA } },
    // Вісім коротких полів: стеля 1000, щоб один збійний запит не коштував у десятки разів більше за звичайний.
    max_tokens: 1_000,
    temperature: 0,
    reasoning: { effort: "low", exclude: true },
  });
}

// Відповідь, яку повторюємо (429, 5xx) чи ні (401, 400 …). status — з HTTP або з тіла error (OpenRouter відповідає й 200).
class ModelHttpError extends Error {
  constructor(
    readonly status: number,
    readonly retryAfterMs: number,
  ) {
    super(`model HTTP ${status}`);
  }
}

type ChatReply = {
  model?: string;
  choices?: { message?: { content?: string | null }; finish_reason?: string | null }[];
  usage?: { prompt_tokens: number; completion_tokens: number };
  error?: { code?: number | string };
};

async function post(client: ModelClient, body: string, signal: AbortSignal): Promise<ChatReply> {
  const response = await (client.fetch ?? fetch)(ENDPOINT, {
    method: "POST",
    headers: { authorization: `Bearer ${client.apiKey}`, "content-type": "application/json", "x-title": "Therapy Scheduling" },
    body,
    signal,
  });
  const reply = (await response.json().catch(() => null)) as ChatReply | null;
  if (response.ok && reply && !reply.error) return reply;
  const status = response.ok ? Number(reply?.error?.code) || 502 : response.status;
  throw new ModelHttpError(status, Number(response.headers.get("retry-after")) * 1_000 || 500);
}

const isAbort = (error: unknown) => error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError");
// Повтор — лише 429, 5xx і мережа (не більше maxRetries: ліміт безкоштовних моделей спільний).
const retryable = (error: unknown) =>
  error instanceof ModelHttpError ? error.status === 429 || error.status >= 500 : !isAbort(error);

async function callModel(
  text: string,
  client: ModelClient | null,
  today: string,
  { timeoutMs = 25_000, maxRetries = 1, deadlineMs = 45_000 }: CallOptions,
): Promise<IntakeCall> {
  if (!client) return { result: { status: "unavailable", reason: "no_key" } };
  // Дедлайн — на весь виклик разом з очікуванням Retry-After: до maxDuration сторінки, щоб людина побачила AC-INTAKE-08.
  const deadline = AbortSignal.timeout(deadlineMs);
  const body = requestBody(text);
  for (let attempt = 0; ; attempt++) {
    try {
      return fromReply(await post(client, body, AbortSignal.any([deadline, AbortSignal.timeout(timeoutMs)])), today, text);
    } catch (error) {
      if (attempt >= maxRetries || !retryable(error)) return { result: { status: "unavailable", reason: failureReason(error) } };
      const waited = await sleep((error as Partial<ModelHttpError>).retryAfterMs ?? 500, true, { signal: deadline }).catch(() => false);
      if (!waited) return { result: { status: "unavailable", reason: "timeout" } };
    }
  }
}

function fromReply(reply: ChatReply, today: string, text: string): IntakeCall {
  const choice = reply.choices?.[0];
  const usage = reply.usage && { input_tokens: reply.usage.prompt_tokens, output_tokens: reply.usage.completion_tokens };
  const call = { modelId: reply.model, stopReason: choice?.finish_reason ?? undefined, usage };
  // Фільтр безпеки моделі відмовив — текст не годиться для чернетки (AC-INTAKE-06).
  if (choice?.finish_reason === "content_filter") return { result: { status: "refused" }, ...call };
  const modelText = choice?.message?.content ?? "";
  return { result: draftFromModelText(modelText, today, text), modelText, ...call };
}

function failureReason(error: unknown): FailureReason {
  if (error instanceof ModelHttpError && error.status === 429) return "rate_limited";
  if (isAbort(error)) return "timeout";
  return "provider_error";
}

// Повідомлення над формою — дослівно з AC.
export function intakeMessage(result: IntakeResult): string {
  switch (result.status) {
    case "ok":
      return MESSAGES.INTAKE_READY;
    case "needs_info":
      return `Draft is incomplete. Missing: ${result.missing.join(", ")}. Fill them in manually.`;
    case "refused":
      return MESSAGES.INTAKE_REFUSED;
    case "unavailable":
      return MESSAGES.INTAKE_UNAVAILABLE;
  }
}
