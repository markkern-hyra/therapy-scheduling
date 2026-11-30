"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

// Пункт навігації з іконкою: поточний розділ (той самий шлях або вкладений) — aria-current="page" і тло primary-soft;
// прозора рамка (у всіх — щоб ширина не скакала) проявляється в forced-colors, де тла немає, — там вона лише в поточного.
// На телефоні — h-11 (44px, ціль дотику), від sm — h-8.
export function NavLink({ href, icon, children }: { href: string; icon: ReactNode; children: string }) {
  const pathname = usePathname();
  const current = pathname === href || pathname.startsWith(`${href}/`);
  return (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      className={`inline-flex h-11 items-center gap-2 rounded-sm border border-transparent px-3 text-sm sm:h-8 ${current ? "bg-primary-soft font-semibold text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground forced-colors:border-0"}`}
    >
      {icon}
      {children}
    </Link>
  );
}
