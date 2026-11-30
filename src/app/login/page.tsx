import type { Metadata } from "next";
import { ErrorMessage } from "@/app/_components/error-message";
import { SubmitButton } from "@/app/_components/submit-button";
import { BrandMark } from "@/components/ui/brand-mark";
import { Card } from "@/components/ui/card";
import { FeaturePanel } from "@/components/ui/feature-panel";
import { ClientsIcon, HoldsIcon, SlotsIcon } from "@/components/ui/icons";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PRODUCT } from "@/lib/product";
import { cookies } from "next/headers";
import { LOGIN_EMAIL_COOKIE } from "@/lib/auth/access";
import { login } from "./actions";

export const metadata: Metadata = { title: "Sign in" };

const FEATURES = [
  { icon: <SlotsIcon />, title: "Slots", description: "Hold a therapist's free slot for a client for 24 hours." },
  { icon: <HoldsIcon />, title: "Holds", description: "Confirm a hold once the client agrees." },
  { icon: <ClientsIcon />, title: "Clients", description: "Client cards with intake details and insurance status." },
];

// Вхід: на широкому екрані ліворуч — панель продукту (знак, призначення, розділи), праворуч — форма; на вузькому — лише
// знак і призначення над формою. Даних немає (вхід до сесії). Кнопка під час входу — «Signing in…» і disabled.
export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { error, next } = await searchParams;
  const email = (await cookies()).get(LOGIN_EMAIL_COOKIE)?.value;

  return (
    <main className="grid flex-1 lg:grid-cols-2">
      <div className="hidden lg:flex">
        <FeaturePanel
          label={PRODUCT.name}
          brand={
            <>
              <BrandMark />
              {PRODUCT.name}
            </>
          }
          headline={PRODUCT.tagline}
          features={FEATURES}
          note="For practice staff. An administrator creates your account."
        />
      </div>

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
              {typeof next === "string" && <input type="hidden" name="next" value={next} />}
              <Label>
                Email
                <Input name="email" type="email" autoComplete="email" defaultValue={email} required />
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
