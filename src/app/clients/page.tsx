import type { Metadata } from "next";
import Link from "next/link";
import { AppNav } from "@/app/_components/app-nav";
import { Avatar } from "@/components/ui/avatar";
import { ButtonLink } from "@/components/ui/button";
import { DescriptionList } from "@/components/ui/description-list";
import { EmptyState } from "@/components/ui/empty-state";
import { AddIcon, ClientIcon } from "@/components/ui/icons";
import { List, ListItem } from "@/components/ui/list";
import { PageHeader } from "@/components/ui/page-header";
import { requireRole } from "@/lib/auth/require-role";
import { canCreateCards, cardFields, emptyClientsText } from "@/lib/scheduling/clients";

export const metadata: Metadata = { title: "Clients" };

// Список карток. Хто що бачить, вирішує RLS: admin і scheduler — усі, у картці дитини — опікуна (AC-CARD-10); терапевт —
// лише свої клієнти (AC-CARD-04, 08) або текст порожнього стану (AC-CARD-09).
export default async function ClientsPage() {
  const { supabase, role, name } = await requireRole();
  const { data: clients, error } = await supabase
    .from("clients")
    .select("id, full_name, kind, email, birth_date, language, guardian_name, guardian_email")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);

  const newClient = canCreateCards(role) && (
    <ButtonLink href="/clients/new">
      <AddIcon />
      New client
    </ButtonLink>
  );

  return (
    <>
      <AppNav role={role} name={name} />
      <main className="mx-auto flex w-full max-w-page flex-1 flex-col gap-6 px-6 py-8">
        <PageHeader
          title="Clients"
          titleId="clients-title"
          description={
            role === "therapist" ? "Clients with a hold or a confirmed session with you." : "All client cards."
          }
          actions={newClient}
        />

        {clients.length === 0 ? (
          <EmptyState icon={<ClientIcon />}>{emptyClientsText(role)}</EmptyState>
        ) : (
          <List aria-labelledby="clients-title">
            {clients.map((client) => {
              const fields = cardFields(client);
              return (
                <ListItem key={client.id}>
                  <Avatar name={client.full_name} />
                  <span className="flex min-w-0 flex-1 flex-col">
                    {/* Розтягнуте посилання: увесь рядок відкриває картку (ціль дотику), у рядку інших дій немає. */}
                    <Link href={`/clients/${client.id}`} className="font-semibold text-primary after:absolute after:inset-0 hover:underline">
                      {client.full_name}
                    </Link>
                    <span className="text-sm break-words text-muted-foreground">{fields.contact}</span>
                  </span>
                  <DescriptionList
                    layout="row"
                    items={[
                      { term: "Type", detail: fields.type },
                      { term: "Date of birth", detail: fields.birthDate, numeric: !!client.birth_date, muted: !client.birth_date },
                      { term: "Language", detail: fields.language, muted: !client.language },
                    ]}
                  />
                </ListItem>
              );
            })}
          </List>
        )}
      </main>
    </>
  );
}
