import { AppNav } from "@/app/_components/app-nav";
import { ErrorMessage } from "@/app/_components/error-message";
import { SlotEvent } from "@/app/_components/slot-event";
import { StaffPageRefusal } from "@/app/_components/staff-page-refusal";
import { SubmitButton } from "@/app/_components/submit-button";
import { Button, ButtonLink } from "@/components/ui/button";
import { CalendarEventLink } from "@/components/ui/calendar-event";
import { Card } from "@/components/ui/card";
import { NextIcon, PreviousIcon } from "@/components/ui/icons";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MonthCalendar } from "@/components/ui/month-calendar";
import { PageHeader } from "@/components/ui/page-header";
import { Select } from "@/components/ui/select";
import { requireRole } from "@/lib/auth/require-role";
import { contactEmail, matchesClient } from "@/lib/scheduling/clients";
import { slotsHref } from "@/lib/scheduling/links";
import { isHoldable, monthSlotsView } from "@/lib/scheduling/status";
import {
  formatDayStep,
  formatMonthShort,
  formatPracticeTime,
  formatWeekday,
  isPracticeDay,
  practiceMonth,
  practiceToday,
  shiftPracticeDay,
} from "@/lib/scheduling/time";
import { staffPageRefusal } from "@/lib/scheduling/visibility";
import { holdSlot } from "./actions";

// Слоти терапевта на день зі статусами, клієнтом і «Held until»; «Hold» — лише для вільного слоту
// (AC-HOLD-01–03, 07, 17, 18, 24, 32, 33). Як у Calendly: день обирають календарем місяця (тоноване коло — у дні є вільний
// слот), вільний час — кнопкою-посиланням (?slot=), і лише біля обраного часу з'являються клієнт і «Hold»; зайняті слоти
// — блоки зі статусом і клієнтом. Правила утримання тримає база, сторінка лише показує. Терапевту — відмова (AC-HOLD-44).
export default async function SlotsPage({ searchParams }: PageProps<"/slots">) {
  const { supabase, role, name } = await requireRole();
  const refusal = staffPageRefusal(role);
  if (refusal) return <StaffPageRefusal title="Slots" role={role} name={name} message={refusal} />;

  const params = await searchParams;
  const now = new Date();
  const today = practiceToday(now);
  const day = isPracticeDay(params.day) ? params.day : today;
  const month = practiceMonth(day);

  const [{ data: therapists, error: therapistsError }, { data: clients, error: clientsError }] = await Promise.all([
    supabase.from("profiles").select("id, full_name, email").eq("role", "therapist").order("full_name"),
    supabase.from("clients").select("id, full_name, kind, email, guardian_email").order("full_name"),
  ]);
  if (therapistsError) throw new Error(therapistsError.message);
  if (clientsError) throw new Error(clientsError.message);
  const therapist = therapists.find((t) => t.id === params.therapist) ?? therapists[0];
  // Пошук клієнта для утримання: за ім'ям або email, дитину — за email опікуна (AC-CARD-02).
  // shortcut: фільтр по вже прочитаних клієнтах бачить лише перші 1000 рядків (max_rows); з такою кількістю — у запит.
  const clientQuery = typeof params.client === "string" ? params.client : "";
  // Обраний вільний час дня (?slot=); чужий чи зайнятий id просто нічого не обирає.
  const selectedSlot = typeof params.slot === "string" ? params.slot : undefined;
  const foundClients = clients.filter((c) => matchesClient(c, clientQuery));

  // Слоти всієї сітки місяця одним запитом (≈ 200 рядків на терапевта): крапки вільних днів і слоти обраного дня.
  const { data: slots, error: slotsError } = therapist
    ? await supabase
        .from("slots")
        .select("id, starts_at, ends_at, holds(id, confirmed_at, expires_at, clients(full_name, email))")
        .eq("therapist_id", therapist.id)
        .gte("starts_at", month.start.toISOString())
        .lt("starts_at", month.end.toISOString())
        .order("starts_at")
    : { data: [], error: null };
  if (slotsError) throw new Error(slotsError.message);
  const { freeDays, ...view } = monthSlotsView(slots, day, now);

  // Кроки днями й місяцями — звичайні посилання на ту саму сторінку з ?day= (і обраним терапевтом та пошуком).
  const dayHref = (d: string) => slotsHref(therapist?.id, d, clientQuery);
  const previous = shiftPracticeDay(day, -1);
  const next = shiftPracticeDay(day, 1);

  return (
    <>
      <AppNav role={role} name={name} />
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-6 py-8">
        <PageHeader title="Slots" description="A therapist's day: free, held and confirmed slots." />
        <ErrorMessage code={params.error} />

        {/* В DOM: фільтр, день, місяць — Tab і телефон доходять до слотів дня раніше за 42 дні місяця; від lg місяць стає в
            ліву колонку під фільтр. */}
        <div className="grid items-start gap-6 lg:grid-cols-[22rem_minmax(0,1fr)] lg:grid-rows-[auto_1fr]">
          <div className="lg:col-start-1 lg:row-start-1">
            <Card>
              <form className="flex flex-col gap-4">
                <input type="hidden" name="day" value={day} />
                {selectedSlot && <input type="hidden" name="slot" value={selectedSlot} />}
                <Label>
                  Therapist
                  <Select name="therapist" defaultValue={therapist?.id}>
                    {therapists.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.full_name ?? t.email}
                      </option>
                    ))}
                  </Select>
                </Label>
                <Label>
                  Find client
                  <Input
                    name="client"
                    type="search"
                    autoComplete="off"
                    defaultValue={clientQuery}
                    placeholder="Name or email"
                  />
                </Label>
                <Button type="submit" variant="secondary">
                  Show
                </Button>
              </form>
            </Card>
          </div>
          <div className="flex flex-col gap-4 lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-col">
                <h2 id="day-slots" className="text-lg font-semibold tabular-nums">
                  {formatWeekday(day)} {day}
                </h2>
                {therapist && (
                  <p id="day-therapist" className="text-sm text-muted-foreground">
                    {therapist.full_name ?? therapist.email}
                  </p>
                )}
              </div>
              <nav aria-label="Days" className="flex items-center gap-1">
                <ButtonLink href={dayHref(previous)} variant="ghost" size="sm" aria-label={`Previous day, ${formatDayStep(previous)}`}>
                  <PreviousIcon />
                  {formatDayStep(previous)}
                </ButtonLink>
                {day !== today && (
                  <ButtonLink href={dayHref(today)} variant="ghost" size="sm">
                    Today
                  </ButtonLink>
                )}
                <ButtonLink href={dayHref(next)} variant="ghost" size="sm" aria-label={`Next day, ${formatDayStep(next)}`}>
                  {formatDayStep(next)}
                  <NextIcon />
                </ButtonLink>
              </nav>
            </div>
            {view.message && <p className="text-sm text-muted-foreground">{view.message}</p>}
            {view.slots.length > 0 && (
              <Card>
                <ol role="list" aria-labelledby="day-slots day-therapist" className="flex flex-col gap-2">
                  {view.slots.map((slot) => {
                    const start = formatPracticeTime(new Date(slot.starts_at));
                    const time = `${start}–${formatPracticeTime(new Date(slot.ends_at))}`;
                    const canHold = therapist && isHoldable(slot.status) && foundClients.length > 0;
                    return (
                      <li key={slot.id}>
                        {canHold && slot.id !== selectedSlot ? (
                          // Як кнопка часу в Calendly: обрати вільний час — і лише біля нього з'являються клієнт і «Hold».
                          <CalendarEventLink href={slotsHref(therapist.id, day, clientQuery, slot.id)} scroll={false}>
                            <span className="tabular-nums">{time}</span>{" "}
                            <span className="font-normal text-muted-foreground">Free</span>
                          </CalendarEventLink>
                        ) : (
                          <SlotEvent
                            status={slot.status}
                            clientName={slot.hold?.clients?.full_name}
                            expiresAt={slot.hold?.expires_at}
                            time={time}
                            selected={canHold}
                          >
                            {canHold && (
                              <form action={holdSlot} className="flex w-full items-center gap-2 sm:w-auto">
                                <input type="hidden" name="slot_id" value={slot.id} />
                                <input type="hidden" name="therapist" value={therapist.id} />
                                <input type="hidden" name="day" value={day} />
                                <input type="hidden" name="client" value={clientQuery} />
                                <div className="min-w-0 flex-1 sm:w-56 sm:flex-none">
                                  {/* Фокус — одразу на клієнта: після вибору часу наступний крок — для кого. */}
                                  <Select size="sm" name="client_id" aria-label={`Client for ${start}`} defaultValue="" required autoFocus>
                                    {/* Без клієнта за замовчуванням: помилковий клік не утримає слот на 24 години. */}
                                    <option value="" disabled>
                                      Choose a client
                                    </option>
                                    {foundClients.map((c) => (
                                      <option key={c.id} value={c.id}>
                                        {c.full_name} — {contactEmail(c)}
                                      </option>
                                    ))}
                                  </Select>
                                </div>
                                <SubmitButton size="sm" pendingLabel="Holding…" aria-label={`Hold ${start}`}>
                                  Hold
                                </SubmitButton>
                              </form>
                            )}
                          </SlotEvent>
                        )}
                      </li>
                    );
                  })}
                </ol>
              </Card>
            )}
          </div>
          <div className="lg:col-start-1 lg:row-start-2">
            <Card>
              <MonthCalendar
                label={month.label}
                weeks={month.weeks}
                selected={day}
                today={today}
                marked={freeDays}
                markLabel="free slots"
                href={dayHref}
                previous={{ href: dayHref(month.previous), label: formatMonthShort(month.previous) }}
                next={{ href: dayHref(month.next), label: formatMonthShort(month.next) }}
              />
            </Card>
          </div>
        </div>
      </main>
    </>
  );
}
