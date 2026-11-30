import { describe, expect, it } from "vitest";
import { accessFor, safeNext } from "@/lib/auth/access";
import { STAFF_ROLES } from "@/lib/auth/roles";

// Що робить requireRole на початку кожної сторінки й server action (proxy — лише UX).
describe("accessFor: хто проходить на сторінку чи в дію", () => {
  it("AC-CARD-07: без входу — на сторінку входу, для будь-якої сторінки", () => {
    expect(accessFor(false, null, STAFF_ROLES)).toBe("login");
    expect(accessFor(false, null, [])).toBe("login");
  });

  it("AC-CARD-11: увійшов без ролі — лише повідомлення про відсутній доступ, навіть там, де роль не потрібна", () => {
    expect(accessFor(true, null, [])).toBe("no-access");
    expect(accessFor(true, null, STAFF_ROLES)).toBe("no-access");
  });

  it("роль не з дозволених — на головну; дозволена чи будь-яка — проходить", () => {
    expect(accessFor(true, "therapist", STAFF_ROLES)).toBe("forbidden");
    expect(accessFor(true, "scheduler", STAFF_ROLES)).toBe("ok");
    expect(accessFor(true, "therapist", [])).toBe("ok");
  });
});

// Куди повернутися після входу (?next= з proxy): лише своя сторінка, інакше — головна.
describe("safeNext: повернення після входу", () => {
  it("своя сторінка з параметрами лишається як є", () => {
    expect(safeNext("/clients/0302dfaf-a0a0-44e9-af9d-3c66c338c750")).toBe("/clients/0302dfaf-a0a0-44e9-af9d-3c66c338c750");
    expect(safeNext("/slots?therapist=t1&day=2026-12-01")).toBe("/slots?therapist=t1&day=2026-12-01");
  });

  it("чужий сайт, протокол, «//», зворотна риска, /login і порожнє — на головну", () => {
    for (const raw of ["//evil.example", "https://evil.example/x", "/\\evil.example", "javascript:alert(1)", "/login", "/login?error=LOGIN_INVALID", "", null, undefined, 42]) {
      expect(safeNext(raw)).toBe("/");
    }
  });

  it("dot-сегменти, що після розбору дають «//хост», — на головну", () => {
    for (const raw of ["/.//evil.example", "/a/..//evil.example", "/%2e//evil.example"]) {
      expect(safeNext(raw)).toBe("/");
    }
  });

  it("адреса, яку не розбирає URL («//[» — некоректний хост), — на головну, а не виняток посеред входу", () => {
    for (const raw of ["//[", "//[::1", "//exa mple.test"]) {
      expect(safeNext(raw)).toBe("/");
    }
  });
});
