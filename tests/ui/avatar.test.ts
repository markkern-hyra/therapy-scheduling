import { describe, expect, it } from "vitest";
import { initials } from "@/components/ui/avatar";

describe("Avatar: ініціали", () => {
  it("перші літери двох перших слів імені; з email — з частини до @", () => {
    expect(initials("Client Seven")).toBe("CS");
    expect(initials("Scheduler One Two")).toBe("SO");
    expect(initials("guardian")).toBe("GU");
    expect(initials("scheduler1@example.test")).toBe("SC");
    expect(initials("  ")).toBe("?");
  });
});

describe("Avatar: символи поза BMP", () => {
  // Половина сурогатної пари рендериться на сервері й у браузері по-різному: React падає з «Hydration failed».
  it("перша літера — цілий символ: емодзі й ієрогліф 𠮷 (U+20BB7) не ріжуться навпіл", () => {
    expect(initials("🌻 Daisy Field")).toBe("🌻D");
    expect(initials("𠮷田 Hanako")).toBe("𠮷H");
    expect(initials("𠮷田")).toBe("𠮷田");
  });
});
