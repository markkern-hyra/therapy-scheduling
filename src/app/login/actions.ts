"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { LOGIN_EMAIL_COOKIE, safeNext } from "@/lib/auth/access";
import { createClient } from "@/lib/supabase/server";

// Вхід email + пароль. Реєстрації в шаблоні немає: користувачів створює
// scripts/create-demo-users.mjs (Admin API), бо вбудований SMTP Supabase
// надсилає лише 2 листи/год і лише членам команди проєкту.
export async function login(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const next = safeNext(formData.get("next"));
  const jar = await cookies();
  // Після відмови введений email і сторінка повернення лишаються: вводити знову треба лише пароль. Email — у короткій
  // httpOnly-cookie для /login, а не в адресі: адреси потрапляють в історію браузера й журнали запитів.
  const back = (error: string) => {
    if (email) jar.set(LOGIN_EMAIL_COOKIE, email, { path: "/login", maxAge: 300, httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" });
    return `/login?${new URLSearchParams({ error, ...(next !== "/" && { next }) })}`;
  };

  if (!email || !password) {
    redirect(back("LOGIN_MISSING"));
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    // Не показуємо текст помилки Auth: він може підказати, чи існує email.
    redirect(back("LOGIN_INVALID"));
  }

  jar.delete({ name: LOGIN_EMAIL_COOKIE, path: "/login" });
  revalidatePath("/", "layout");
  redirect(next);
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}
