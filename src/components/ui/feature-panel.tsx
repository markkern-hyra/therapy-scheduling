import type { ReactNode } from "react";

type Feature = { icon: ReactNode; title: string; description: string };

// Панель продукту поруч із формою входу: знак і назва вгорі, головне речення й розділи з іконками в колі card, примітка
// внизу; тло primary-soft (DESIGN.md, розділ 2). Коли її показувати (лише широкий екран), вирішує сторінка.
export function FeaturePanel({
  label,
  brand,
  headline,
  features,
  note,
}: {
  label: string;
  brand: ReactNode;
  headline: string;
  features: Feature[];
  note: string;
}) {
  return (
    <section aria-label={label} className="flex flex-1 flex-col justify-between gap-8 bg-primary-soft p-8 text-foreground">
      <div className="flex items-center gap-3 text-base font-semibold">{brand}</div>
      <div className="flex max-w-md flex-col gap-8">
        <p className="text-3xl font-bold tracking-tight">{headline}</p>
        <ul role="list" className="flex flex-col gap-4">
          {features.map((f) => (
            <li key={f.title} className="flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-card text-primary">{f.icon}</span>
              <span className="flex flex-col">
                <span className="font-semibold">{f.title}</span>
                <span className="text-sm text-muted-foreground">{f.description}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
      <p className="text-sm text-muted-foreground">{note}</p>
    </section>
  );
}
