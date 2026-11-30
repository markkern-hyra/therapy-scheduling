import type { ReactNode } from "react";

export type Description = {
  term: string;
  detail: ReactNode;
  // Дата й час — табличні цифри (DESIGN.md, розділ 3); відсутнє значення («Not provided») — приглушене.
  numeric?: boolean;
  muted?: boolean;
};

const LAYOUTS = {
  // Дані картки: 1–3 колонки за шириною, значення — text-base font-medium.
  card: { dl: "grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-3", pair: "gap-1", dt: "text-sm", dd: "text-base", strong: "font-medium" },
  // У рядку списку (клієнти, утримання): три рівні колонки, тож значення стоять стовпцями від рядка до рядка; до lg —
  // на всю ширину рядка під іменем. wrap-anywhere — довге значення без пробілів (email терапевта) переноситься в межах
  // своєї колонки, а не налазить на сусідню.
  row: { dl: "grid w-full grid-cols-3 gap-4 text-sm lg:w-md", pair: "", dt: "text-xs", dd: "wrap-anywhere", strong: "" },
};

// Пари «підпис — значення» (<dl>): підпис над значенням.
export function DescriptionList({ items, layout = "card" }: { items: Description[]; layout?: keyof typeof LAYOUTS }) {
  const l = LAYOUTS[layout];
  return (
    <dl className={l.dl}>
      {items.map((item) => (
        <div key={item.term} className={`flex flex-col ${l.pair}`}>
          <dt className={`${l.dt} text-muted-foreground`}>{item.term}</dt>
          <dd className={`${l.dd} ${item.muted ? "text-muted-foreground" : l.strong} ${item.numeric ? "tabular-nums" : ""}`}>
            {item.detail}
          </dd>
        </div>
      ))}
    </dl>
  );
}
