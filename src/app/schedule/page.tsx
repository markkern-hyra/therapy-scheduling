import { AppNav } from "@/app/_components/app-nav";
import { WeekCalendar } from "@/app/_components/week-calendar";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { NextIcon, PreviousIcon, ScheduleIcon } from "@/components/ui/icons";
import { PageHeader } from "@/components/ui/page-header";
import { requireRole } from "@/lib/auth/require-role";
import { scheduleHref } from "@/lib/scheduling/links";
import { isPracticeDay, practiceToday, practiceWeek, shiftPracticeDay } from "@/lib/scheduling/time";
import { therapistWeek } from "@/lib/scheduling/visibility";

// Власний тиждень терапевта пн–нд календарем зі статусами слотів і ім'ям клієнта, без email; перемикання тижнів
// (AC-HOLD-09, 21, 30, 31, 40). Що показати, вирішує функція бази therapist_schedule.
export default async function SchedulePage({ searchParams }: PageProps<"/schedule">) {
  const { supabase, role, name } = await requireRole("therapist");
  const params = await searchParams;
  const now = new Date();
  const today = practiceToday(now);
  const week = practiceWeek(isPracticeDay(params.week) ? params.week : today);

  const { data, error } = await supabase.rpc("therapist_schedule", {
    p_from: week.start.toISOString(),
    p_to: week.end.toISOString(),
  });
  if (error) throw new Error(error.message);
  const byDay = new Map(therapistWeek(data, now).map(({ day, slots }) => [day, slots]));
  const days = Array.from({ length: 7 }, (_, i) => shiftPracticeDay(week.monday, i)).map((day) => ({
    day,
    slots: byDay.get(day) ?? [],
  }));
  const thisWeek = practiceWeek(today).monday;

  return (
    <>
      <AppNav role={role} name={name} />
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-6 py-8">
        <PageHeader
          title="Schedule"
          description={<span className="tabular-nums">{`${week.monday} – ${week.sunday}`}</span>}
          actions={
            <nav aria-label="Weeks" className="flex items-center gap-1">
              <ButtonLink href={scheduleHref(shiftPracticeDay(week.monday, -7))} variant="ghost" size="sm">
                <PreviousIcon />
                Previous week
              </ButtonLink>
              {week.monday !== thisWeek && (
                <ButtonLink href={scheduleHref(thisWeek)} variant="ghost" size="sm">
                  This week
                </ButtonLink>
              )}
              <ButtonLink href={scheduleHref(shiftPracticeDay(week.monday, 7))} variant="ghost" size="sm">
                Next week
                <NextIcon />
              </ButtonLink>
            </nav>
          }
        />
        {byDay.size === 0 ? (
          <EmptyState icon={<ScheduleIcon />}>No slots this week.</EmptyState>
        ) : (
          <WeekCalendar days={days} today={today} />
        )}
      </main>
    </>
  );
}
