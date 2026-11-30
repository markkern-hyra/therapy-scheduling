import type { Role } from "./roles";

export type Access = "login" | "no-access" | "forbidden" | "ok";

// Рішення requireRole: без входу — сторінка входу (AC-CARD-07); увійшов без ролі — лише повідомлення, що доступу ще
// немає (AC-CARD-11); роль не з `allowed` — головна; порожній `allowed` — будь-яка роль.
export function accessFor(signedIn: boolean, role: Role | null, allowed: readonly Role[]): Access {
  if (!signedIn) return "login";
  if (!role) return "no-access";
  return allowed.length === 0 || allowed.includes(role) ? "ok" : "forbidden";
}

// Email після невдалого входу — коротка httpOnly-cookie для /login (ставить дія входу), щоб не вводити його знову.
export const LOGIN_EMAIL_COOKIE = "login_email";

// Куди повернутися після входу (?next=, його ставить proxy): лише сторінка цього сайту, крім самого /login, інакше — головна.
// Чужий хост, «//», зворотна риска й інші протоколи відсіює порівняння origin; а «/.//evil.example» після розбору стає
// шляхом «//evil.example» на тому самому origin — тож відкидаємо й результат, що починається з «//». Адреса, яку URL не
// розбирає («//[»), — теж головна: інакше виняток зірвав би вхід навіть із правильним паролем.
export function safeNext(raw: unknown): string {
  if (typeof raw !== "string" || !raw.startsWith("/") || !URL.canParse(raw, "http://local")) return "/";
  const url = new URL(raw, "http://local");
  const path = url.pathname + url.search;
  if (url.origin !== "http://local" || url.pathname === "/login" || path.startsWith("//")) return "/";
  return path;
}
