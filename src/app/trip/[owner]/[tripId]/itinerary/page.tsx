"use client";

import { useEffect, useRef, useState } from "react";
import { PencilSquareIcon } from "@heroicons/react/24/outline";
import { useTrip } from "@/components/trip/TripContext";
import EditItinerary from "@/components/trip/EditItinerary";
import TripPhoto from "@/components/trip/TripPhoto";
import SaveTripButton from "@/components/trip/SaveTripButton";
import ShareTripButton from "@/components/trip/ShareTripButton";
import Tags from "@/components/Tags";
import { buttonPrimary, PageTitle } from "@/components/ui/ui";
import { formatDay } from "@/lib/trip-helpers";

// Figma ItineraryPage-1: "Your AI-Crafted Journey", every day hour by hour.
export default function TripItineraryPage() {
  const { stored, photosLoading, isOwner } = useTrip();
  const { trip, photos } = stored;
  const [editing, setEditing] = useState(false);
  const [notice, setNotice] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const wasEditing = useRef(false);

  // After editing, bring the reader (and the keyboard) back to the top.
  useEffect(() => {
    if (wasEditing.current && !editing) heading.current?.focus();
    wasEditing.current = editing;
  }, [editing]);

  function startEditing() {
    setNotice("");
    setEditing(true);
  }

  if (editing && isOwner) {
    return (
      <article className="mx-auto max-w-6xl">
        <PageTitle>Your AI-Crafted Journey</PageTitle>
        <EditItinerary
          onDone={(message) => {
            setNotice(message);
            setEditing(false);
          }}
        />
      </article>
    );
  }

  return (
    <article className="mx-auto max-w-6xl">
      <PageTitle>Your AI-Crafted Journey</PageTitle>

      <header className="mt-10">
        <p role="status" className="mb-6 rounded-xl bg-green-50 p-4 font-lato text-green-900 empty:hidden">
          {notice}
        </p>
        <h2
          ref={heading}
          tabIndex={-1}
          className="scroll-mt-40 font-montserrat text-2xl font-semibold text-black outline-none md:text-4xl"
        >
          {trip.title}
        </h2>
        <Tags tags={trip.tags} />
        <p className="mt-5 font-montserrat text-lg leading-relaxed text-black">{trip.summary}</p>
      </header>

      <ol className="mt-10 space-y-8">
        {trip.days.map((day) => {
          const date = formatDay(day.date);
          return (
            <li key={day.dayNumber} className="grid gap-4 xl:grid-cols-[1fr_240px] xl:items-start xl:gap-6">
              <section
                aria-labelledby={`day-${day.dayNumber}`}
                className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 sm:grid sm:grid-cols-[120px_1fr] sm:gap-6 sm:p-8"
              >
                {/* Day number and date */}
                <header className="mb-4 sm:mb-0 sm:text-right">
                  <h3 id={`day-${day.dayNumber}`} className="font-lato text-xl uppercase text-black">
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

              <TripPhoto
                photo={photos[day.imageQuery]}
                loading={photosLoading}
                className="aspect-[21/9] w-full rounded-3xl ring-1 ring-black/20 xl:aspect-square"
                sizes="(max-width: 1280px) 100vw, 240px"
              />
            </li>
          );
        })}
      </ol>

      <div className="mt-12 flex flex-wrap justify-center gap-4">
        {/* Asking the AI to edit will join this button as a second choice (Figma ItineraryPage-2) */}
        {isOwner && (
          <button type="button" onClick={startEditing} className={`${buttonPrimary} w-full max-w-xs`}>
            <PencilSquareIcon className="h-5 w-5" aria-hidden="true" />
            Tweak This Trip
          </button>
        )}
        <ShareTripButton className="w-full max-w-xs" />
        <SaveTripButton className="w-full max-w-xs" />
      </div>
    </article>
  );
}
