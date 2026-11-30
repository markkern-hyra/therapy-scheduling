import type { ReactNode } from "react";
import { ErrorMessage } from "@/app/_components/error-message";
import { SubmitButton } from "@/app/_components/submit-button";
import { BrandMark } from "@/components/ui/brand-mark";
import { Card } from "@/components/ui/card";
import { ClientsIcon, HoldsIcon, SlotsIcon } from "@/components/ui/icons";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PRODUCT } from "@/lib/product";
import { login } from "./actions";

const FEATURES: { icon: ReactNode; title: string; description: string }[] = [
  { icon: <SlotsIcon />, title: "Slots", description: "Hold a therapist's free slot for a client for 24 hours." },
  { icon: <HoldsIcon />, title: "Holds", description: "Confirm a hold once the client agrees." },
  { icon: <ClientsIcon />, title: "Clients", description: "Client cards with intake details and insurance status." },
];

// Вхід: на широкому екрані ліворуч — панель продукту (знак, призначення, розділи), праворуч — форма; на вузькому — лише
// знак і призначення над формою. Даних немає (вхід до сесії). Кнопка під час входу — «Signing in…» і disabled.
export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { error } = await searchParams;

  return (
    <main className="grid flex-1 lg:grid-cols-2">
      <section aria-label={PRODUCT.name} className="hidden flex-col justify-between gap-8 bg-primary-soft p-8 lg:flex">
        <div className="flex items-center gap-3 text-base font-semibold">
          <BrandMark />
          {PRODUCT.name}
        </div>
        <div className="flex max-w-md flex-col gap-8">
          <p className="text-3xl font-bold tracking-tight text-foreground">{PRODUCT.tagline}</p>
          <ul role="list" className="flex flex-col gap-4">
            {FEATURES.map((f) => (
              <li key={f.title} className="flex items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-card text-primary shadow-card">
                  {f.icon}
                </span>
                <span className="flex flex-col">
                  <span className="font-semibold">{f.title}</span>
                  <span className="text-sm text-muted-foreground">{f.description}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <p className="text-sm text-muted-foreground">For practice staff. An administrator creates your account.</p>
      </section>

      <div className="flex flex-col justify-center px-6 py-8">
        <div className="mx-auto flex w-full max-w-sm flex-col gap-6">
          <div className="flex items-center gap-3 lg:hidden">
            <BrandMark />
            <div className="flex flex-col">
              <span className="text-base font-semibold">{PRODUCT.name}</span>
              <span className="text-sm text-muted-foreground">{PRODUCT.tagline}</span>
            </div>
          </div>
          <Card>
            <div className="flex flex-col gap-1">
              <h1 className="text-2xl font-semibold">Sign in</h1>
              <p className="text-sm text-muted-foreground">Use your practice email and password.</p>
            </div>
            <ErrorMessage code={error} />
            <form action={login} className="flex flex-col gap-4">
              <Label>
                Email
                <Input name="email" type="email" autoComplete="email" required />
              </Label>
              <Label>
                Password
                <Input name="password" type="password" autoComplete="current-password" required />
              </Label>
              <SubmitButton pendingLabel="Signing in…">Sign in</SubmitButton>
            </form>
          </Card>
        </div>
      </div>
    </main>
  );
}
