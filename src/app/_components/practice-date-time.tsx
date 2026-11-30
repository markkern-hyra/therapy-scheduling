import { formatPracticeDateTime } from "@/lib/scheduling/time";

// Дата й час за LA, що не рвуться всередині: у вузькій колонці час переходить під дату, а не «2026-12-» / «01 11:00».
export function PracticeDateTime({ at }: { at: string }) {
  const [date, time] = formatPracticeDateTime(new Date(at)).split(" ");
  return (
    <>
      <span className="whitespace-nowrap">{date}</span> <span className="whitespace-nowrap">{time}</span>
    </>
  );
}
