#!/usr/bin/env node
// Запобіжник ref для jobs db-deploy-staging і db-deploy (.github/workflows/ci.yml): рядок підключення SUPABASE_DB_URL
// має вести саме в проєкт EXPECT_REF. У журнал — лише ref (він публічний, є в NEXT_PUBLIC_SUPABASE_URL), ніколи рядок.
//
// Ref беремо з користувача postgres.<ref> рядка Session pooler: обидва наші проєкти сидять на тому самому пулері
// eu-west-1, тож проєкт визначає саме користувач. Параметр user у рядку запиту (?user=…) Supabase CLI (pgconn) ставить
// поверх користувача з адреси — такий рядок відхиляємо: інакше запобіжник бачив би один проєкт, а CLI ішов би в інший.
//
// Змінні: SUPABASE_DB_URL (секрет environment), EXPECT_REF (змінна репо), DB_LABEL (staging чи production).
// Тест: tests/scripts/db-url-ref.test.ts.
const POOLER_USER = /^postgres(?:ql)?:\/\/postgres\.([a-z0-9]+):/;

function fail(message) {
  console.log(`::error title=db-url-ref::${message}`);
  process.exit(1);
}

const url = process.env.SUPABASE_DB_URL ?? "";
const expected = process.env.EXPECT_REF ?? "";
const label = process.env.DB_LABEL || "?";

if (!url) fail(`Секрет SUPABASE_DB_URL (${label}) не задано.`);
if (!expected) fail(`Не задано очікуваний ref для ${label} (змінні репо SUPABASE_STAGING_REF / SUPABASE_PROD_REF).`);

const ref = POOLER_USER.exec(url)?.[1];
if (!ref) {
  fail(
    `SUPABASE_DB_URL (${label}) не схожий на рядок Session pooler (postgres.<ref>:…@…:5432). ` +
      `Скопіюйте його з Connect у потрібному проєкті.`,
  );
}

// shortcut: рядок запиту — усе після першого «?»; «?» у незакодованому паролі дасть хибну тривогу лише з ключем user.
const query = url.includes("?") ? url.slice(url.indexOf("?") + 1) : "";
if ([...new URLSearchParams(query).keys()].some((key) => key.trim().toLowerCase() === "user")) {
  fail(`SUPABASE_DB_URL (${label}) задає користувача через параметр user у рядку запиту — приберіть його (у рядку з Connect його немає).`);
}

if (ref !== expected) fail(`Рядок підключення (${label}) веде не в очікуваний проєкт. Міграцію зупинено.`);
console.log(`Ціль міграцій: проєкт ${ref} (${label})`);
