import type { Metadata } from "next";
import { AppNav } from "@/app/_components/app-nav";
import { ErrorMessage } from "@/app/_components/error-message";
import { StaffPageRefusal } from "@/app/_components/staff-page-refusal";
import { StatusBadge } from "@/app/_components/status-badge";
import { SubmitButton } from "@/app/_components/submit-button";
import { PracticeDateTime } from "@/app/_components/practice-date-time";
import { DescriptionList } from "@/components/ui/description-list";
import { EmptyState } from "@/components/ui/empty-state";
import { HoldsIcon } from "@/components/ui/icons";
import { List, ListItem } from "@/components/ui/list";
import { PageHeader } from "@/components/ui/page-header";
import { requireRole } from "@/lib/auth/require-role";
import { formatPracticeDateTime } from "@/lib/scheduling/time";
import { schedulerHolds, staffPageRefusal } from "@/lib/scheduling/visibility";
import { confirmHold } from "./actions";

export const metadata: Metadata = { title: "Holds" };

// Список утримань планувальника й адміністратора: клієнт, терапевт, слот, статус і «Held until»
// (AC-HOLD-05, 06, 20, 28, 29, 37, 38, 42, 43), «Confirm» лише для «Held» (AC-HOLD-12); терапевту — лише відмова
// (AC-HOLD-44).
export default async function HoldsPage({ searchParams }: PageProps<"/holds">) {
  const { supabase, role, name } = await requireRole();
  const refusal = staffPageRefusal(role);
  if (refusal) return <StaffPageRefusal title="Holds" role={role} name={name} message={refusal} />;

  const params = await searchParams;
  const now = new Date();
  // shortcut: бачимо лише перші 1000 рядків (max_rows), а майбутніх утримань у практиці набагато менше; більше — посторінково.
  const { data, error } = await supabase
    .from("holds")
    .select(
      "id, client_id, slot_id, created_at, confirmed_at, expires_at, clients(full_name), slots!inner(starts_at, profiles(full_name, email))",
    )
    .is("confirmed_at", null)
    .gt("slots.starts_at", now.toISOString());
  if (error) throw new Error(error.message);
  const holds = schedulerHolds(data, now);

  return (
    <>
      <AppNav role={role} name={name} />
      <main className="mx-auto flex w-full max-w-page flex-1 flex-col gap-6 px-6 py-8">
        <PageHeader title="Holds" titleId="holds-title" description="Held and expired holds by slot time, nearest first." />
        <ErrorMessage code={params.error} />
        {holds.length === 0 ? (
          <EmptyState icon={<HoldsIcon />}>No holds.</EmptyState>
        ) : (
          <List aria-labelledby="holds-title">
            {holds.map((hold) => {
              // Політика profiles показує планувальнику лише роль therapist; колишній терапевт — без імені.
              const therapist = hold.slots.profiles?.full_name ?? hold.slots.profiles?.email;
              return (
                <ListItem key={hold.id}>
                  <span className="min-w-0 flex-1 font-medium break-words">{hold.clients.full_name}</span>
                  {/* Терапевт, слот і «Held until» — стовпцями поруч зі статусом і «Confirm»: на широкому екрані дані рядка
                      стоять біля його дії, а не за тисячу пікселів від неї. */}
                  <DescriptionList
                    layout="row"
                    items={[
                      { term: "Therapist", detail: therapist ?? "—", muted: !therapist },
                      { term: "Slot", detail: <PracticeDateTime at={hold.slots.starts_at} />, numeric: true },
                      ...(hold.status === "Held"
                        ? [{ term: "Held until", detail: <PracticeDateTime at={hold.expires_at} />, numeric: true }]
                        : []),
                    ]}
                  />
                  {/* Статус і дія — у колонці однієї ширини від lg: у «Expired» без «Confirm» стовпці не з'їжджають. */}
                  <span className="flex items-center gap-4 lg:w-48">
                    <StatusBadge status={hold.status} />
                    {hold.status === "Held" && (
                      <form action={confirmHold}>
                        <input type="hidden" name="hold_id" value={hold.id} />
                        <SubmitButton
                          variant="secondary"
                          size="sm"
                          pendingLabel="Confirming…"
                          aria-label={`Confirm hold for ${hold.clients.full_name}, ${formatPracticeDateTime(new Date(hold.slots.starts_at))}`}
                        >
                          Confirm
                        </SubmitButton>
                      </form>
                    )}
                  </span>
                </ListItem>
              );
            })}
          </List>
        )}
      </main>
    </>
  );
}
