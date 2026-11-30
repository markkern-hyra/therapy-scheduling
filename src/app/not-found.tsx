import type { Metadata } from "next";
import { AppNav } from "@/app/_components/app-nav";
import { ButtonLink } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { requireRole } from "@/lib/auth/require-role";

export const metadata: Metadata = { title: "404" };

// Неіснуюча адреса — у шапці застосунку; текст — той самий, що в стандартній сторінці Next; дія — назад на головну
// (secondary, як єдина дія на /no-access).
export default async function NotFound() {
  const { role, name } = await requireRole();
  return (
    <>
      <AppNav role={role} name={name} />
      <main className="mx-auto flex w-full max-w-page flex-1 flex-col gap-6 px-6 py-8">
        <PageHeader title="404" description="This page could not be found." />
        <div>
          <ButtonLink href="/" variant="secondary">
            Home
          </ButtonLink>
        </div>
      </main>
    </>
  );
}
