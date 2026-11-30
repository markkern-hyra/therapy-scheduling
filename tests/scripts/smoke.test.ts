import { execFile } from "node:child_process";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import path from "node:path";
import { promisify } from "node:util";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { repoRoot } from "./run-script";

// scripts/smoke.mjs проти локального сервера, що віддає /, /login і /api/health як застосунок. Дія з postmortem дрілу
// 30.11.2026 (docs/incidents/2026-11-30-staging-supabase-url.md): smoke звіряє supabaseRef деплою з очікуваним ref
// середовища (EXPECT_SUPABASE_REF) і прямо називає змінну. Мережі поза localhost і секретів тест не потребує.
const STAGING = "aaaaaaaaaaaaaaaaaaaa";
const PROD = "bbbbbbbbbbbbbbbbbbbb";
const run = promisify(execFile);

let health: Record<string, unknown> = {};
let server: Server;
let base = "";

beforeAll(async () => {
  server = createServer((req, res) => {
    if (req.url === "/") return res.writeHead(307, { location: "/login" }).end();
    if (req.url === "/login") return res.writeHead(200, { "content-type": "text/html" }).end('<input type="password">');
    if (req.url === "/api/health") {
      return res.writeHead(health.db === "ok" ? 200 : 503, { "content-type": "application/json" }).end(JSON.stringify(health));
    }
    res.writeHead(404).end();
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
afterAll(() => new Promise<void>((resolve) => server.close(() => resolve())));

async function smoke(body: Record<string, unknown>, expectRef?: string) {
  health = { ok: body.db === "ok", sha: "local", env: "preview", appEnv: "staging", ...body };
  const env = { ...process.env, SMOKE_TARGET: "deploy", EXPECT_SUPABASE_REF: expectRef, VERCEL_AUTOMATION_BYPASS_SECRET: "" };
  try {
    const { stdout } = await run(process.execPath, [path.join(repoRoot, "scripts", "smoke.mjs"), base], { env });
    return { code: 0, out: stdout };
  } catch (error) {
    const e = error as { code: number; stdout: string };
    return { code: e.code, out: e.stdout };
  }
}

describe("scripts/smoke.mjs: деплой ходить у свою базу (supabaseRef)", () => {
  it("зелений, коли supabaseRef деплою — очікуваний ref середовища", async () => {
    const { code, out } = await smoke({ db: "ok", supabaseRef: STAGING }, STAGING);
    expect(out).toContain("OK —");
    expect(code).toBe(0);
  });

  it("червоний і називає змінну, коли supabaseRef порожній: NEXT_PUBLIC_SUPABASE_URL — не адреса проєкту Supabase", async () => {
    const { code, out } = await smoke({ db: "down", reason: "status-0", supabaseRef: null }, STAGING);
    expect(out).toMatch(/::error.*supabaseRef порожній.*NEXT_PUBLIC_SUPABASE_URL/);
    expect(code).toBe(1);
  });

  it("червоний, коли база відповідає, але це база іншого середовища (preview чи staging на прод-базі)", async () => {
    const { code, out } = await smoke({ db: "ok", supabaseRef: PROD }, STAGING);
    expect(out).toMatch(new RegExp(`::error.*ходить у базу ${PROD}, а очікувалась ${STAGING}`));
    expect(code).toBe(1);
  });

  it("без EXPECT_SUPABASE_REF (локальний запуск, D0) — перевірки ref немає", async () => {
    const { code } = await smoke({ db: "ok", supabaseRef: PROD });
    expect(code).toBe(0);
  });
});
