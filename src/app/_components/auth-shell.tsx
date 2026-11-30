import type { ReactNode } from "react";
import { BrandMark } from "@/components/ui/brand-mark";
import { Card } from "@/components/ui/card";
import { PRODUCT } from "@/lib/product";

// «Доступу ще немає»: лише знак і назва продукту над карткою з повідомленням, без навігації й даних (AC-CARD-11).
// Вхід має власний макет (src/app/login/page.tsx).
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-6 px-6 py-6">
      <div className="flex items-center gap-3 text-base font-semibold">
        <BrandMark />
        {PRODUCT.name}
      </div>
      <Card>{children}</Card>
    </main>
  );
}
