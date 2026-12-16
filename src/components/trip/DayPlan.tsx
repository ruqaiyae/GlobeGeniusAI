import { formatDay } from "@/lib/trip-helpers";
import type { TripDay } from "@/lib/trip-types";

/** One day of the itinerary, hour by hour. Used on the page and in AI edit previews. */
export default function DayPlan({ day, idPrefix = "day" }: { day: TripDay; idPrefix?: string }) {
  const date = formatDay(day.date);
  return (
    <section
      aria-labelledby={`${idPrefix}-${day.dayNumber}`}
      className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 print:border print:border-gray-300 print:p-5 print:shadow-none print:ring-0 sm:grid sm:grid-cols-[120px_1fr] sm:gap-6 sm:p-8"
    >
      {/* Day number and date */}
      <header className="mb-4 sm:mb-0 sm:text-right">
        <h3 id={`${idPrefix}-${day.dayNumber}`} className="font-lato text-xl uppercase text-black">
          Day {day.dayNumber}
        </h3>
        {date && (
          <p className="font-lato text-gray-800">
            {date.weekday}
            <br />
            <time dateTime={day.date ?? undefined}>{date.label}</time>
          </p>
        )}
        <p className="mt-2 font-lato text-sm italic text-gray-700">{day.title}</p>
      </header>

      {/* Stops, each with its activities */}
      <div className="border-l-2 border-gray-800 pl-5">
        {day.stops.length === 0 && <p className="font-lato text-gray-700">Nothing planned yet.</p>}
        {day.stops.map((stop, i) => (
          <div key={`${stop.place}-${i}`} className={i > 0 ? "mt-4" : ""}>
            <h4 className="font-lato font-bold text-black">{stop.place}</h4>
            <ul className="mt-1 space-y-1">
              {stop.activities.map((a, j) => (
                <li key={j} className="grid grid-cols-[3.5rem_1fr] gap-2 font-lato text-gray-800">
                  <time className="tabular-nums">{a.time}</time>
                  <span>{a.description}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
