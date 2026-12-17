"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeftIcon } from "@heroicons/react/24/outline";
import { SectionTitle } from "@/components/ui/ui";
import { formatDay } from "@/lib/trip-helpers";
import type { Trip } from "@/lib/trip-types";
import { DayStops } from "./DayPlan";
import type { PickedStop } from "./LeafletMap";
import TripMap from "./TripMap";

// The map and the text beside it. With nothing picked, the text is a short
// highlight for every day. Pick a stop and it becomes that day's full plan.
export default function MapAndDays({ trip }: { trip: Trip }) {
  const [picked, setPicked] = useState<PickedStop | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const day = trip.days.find((d) => d.dayNumber === picked?.day);
  const date = formatDay(day?.date ?? null);

  // On phones the text sits below the map, so bring it into view.
  useEffect(() => {
    if (!picked || window.matchMedia("(min-width: 1024px)").matches) return;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    panel.current?.scrollIntoView({ block: "start", behavior: smooth ? "smooth" : "auto" });
  }, [picked]);

  function showAllDays() {
    setPicked(null);
    panel.current?.focus(); // the button disappears, so keep the keyboard's place
  }

  return (
    <section className="mt-14 grid gap-10 lg:grid-cols-[3fr_2fr]">
      <div>
        <SectionTitle>Map Your Journey</SectionTitle>
        <TripMap trip={trip} picked={picked} onPick={setPicked} className="mt-4 h-80 md:h-96" />
        <p className="mt-2 font-lato text-muted">
          Each number is a day. Choose one to see that day&apos;s full plan.
        </p>
      </div>

      <div ref={panel} tabIndex={-1} className="scroll-mt-28 outline-none">
        <p role="status" className="sr-only">
          {day ? `Showing the full plan for day ${day.dayNumber}` : ""}
        </p>
        {day ? (
          <>
            <SectionTitle>Day {day.dayNumber} Plan</SectionTitle>
            <button
              type="button"
              onClick={showAllDays}
              className="mt-2 inline-flex cursor-pointer items-center gap-2 rounded font-montserrat font-medium text-ocean hover:underline"
            >
              <ArrowLeftIcon className="h-4 w-4" aria-hidden="true" />
              Back to all days
            </button>
            <h3 className="mt-4 font-montserrat text-xl font-semibold text-navy">{day.title}</h3>
            {date && (
              <p className="font-lato text-muted">
                {date.weekday}, <time dateTime={day.date ?? undefined}>{date.label}</time>
              </p>
            )}
            <p className="mb-5 mt-1 font-montserrat leading-relaxed text-navy">{day.summary}</p>
            <DayStops day={day} activeStop={picked?.stop} />
          </>
        ) : (
          <>
            <SectionTitle>Daily Highlights</SectionTitle>
            <ol className="mt-4 space-y-4">
              {trip.days.map((d) => (
                <li key={d.dayNumber}>
                  <h3 className="font-montserrat text-xl font-semibold text-navy">
                    Day {d.dayNumber}: {d.title}
                  </h3>
                  <p className="mt-1 font-montserrat leading-relaxed text-navy">{d.summary}</p>
                </li>
              ))}
            </ol>
          </>
        )}
      </div>
    </section>
  );
}
