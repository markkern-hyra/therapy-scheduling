import { describe, expect, it } from "vitest";
import { repoRoot, runScript } from "./run-script";

// Синтетичні ref і пароль: справжніх рядків підключення в тестах немає.
const STAGING = "aaaaaaaaaaaaaaaaaaaa";
const PROD = "bbbbbbbbbbbbbbbbbbbb";
const pooler = (ref: string, query = "") =>
  `postgresql://postgres.${ref}:not-a-password@aws-0-eu-west-1.pooler.supabase.com:5432/postgres${query}`;

const run = (url: string | undefined, expect = STAGING) =>
  runScript("db-url-ref.mjs", repoRoot, { SUPABASE_DB_URL: url, EXPECT_REF: expect, DB_LABEL: "staging" });

describe("scripts/db-url-ref.mjs", () => {
  it("passes and prints only the ref when the Session pooler URL leads to the expected project", () => {
    const { code, out } = run(pooler(STAGING));
    expect(out).toContain(`Ціль міграцій: проєкт ${STAGING} (staging)`);
    expect(out).not.toContain("not-a-password");
    expect(code).toBe(0);
  });

  it("accepts the postgres:// scheme and harmless query parameters such as sslmode", () => {
    const { code } = run(pooler(STAGING, "?sslmode=require").replace("postgresql://", "postgres://"));
    expect(code).toBe(0);
  });

  it("stops when the URL leads to another project", () => {
    const { code, out } = run(pooler(PROD));
    expect(out).toContain("::error");
    expect(out).toContain("веде не в очікуваний проєкт");
    expect(code).toBe(1);
  });

  it.each([
    ["plain", `?user=postgres.${PROD}`],
    ["after another parameter", `?sslmode=require&user=postgres.${PROD}`],
    ["percent-encoded key", `?%75ser=postgres.${PROD}`],
    ["upper-case key", `?USER=postgres.${PROD}`],
  ])("stops when a user query parameter overrides the user from the authority (%s)", (_name, query) => {
    const { code, out } = run(pooler(STAGING, query));
    expect(out).toContain("параметр user");
    expect(out).not.toContain(`Ціль міграцій`);
    expect(code).toBe(1);
  });

  it("stops when the URL is not a Session pooler string (direct connection without postgres.<ref>)", () => {
    const { code, out } = run(`postgresql://postgres:not-a-password@db.${STAGING}.supabase.co:5432/postgres`);
    expect(out).toContain("не схожий на рядок Session pooler");
    expect(out).not.toContain("not-a-password");
    expect(code).toBe(1);
  });

  it("stops when the secret or the expected ref is missing", () => {
    expect(run(undefined).code).toBe(1);
    expect(run(pooler(STAGING), "").code).toBe(1);
  });
});
