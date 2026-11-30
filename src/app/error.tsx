"use client";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { MESSAGES } from "@/lib/scheduling/messages";

// Необроблена помилка сторінки чи дії — напр. зв'язок обірвався під час «Hold»: замість екрана помилки фреймворку —
// загальний текст і повтор. retry перечитує сторінку, тож видно, чи дія встигла записатися.
export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-4 px-6 py-8">
      <Alert>{MESSAGES.UNKNOWN}</Alert>
      <div>
        <Button onClick={() => retry()}>Try again</Button>
      </div>
    </main>
  );
}
