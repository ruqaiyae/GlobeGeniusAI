"use client";

import { useEffect, useRef, useState } from "react";
import { useTrip } from "@/components/trip/TripContext";
import AiEdit from "@/components/trip/AiEdit";
import DayPlan from "@/components/trip/DayPlan";
import EditItinerary from "@/components/trip/EditItinerary";
import TripPhoto from "@/components/trip/TripPhoto";
import ItineraryMenu from "@/components/trip/ItineraryMenu";
import SaveTripButton from "@/components/trip/SaveTripButton";
import ShareTripButton from "@/components/trip/ShareTripButton";
import TweakMenu from "@/components/trip/TweakMenu";
import Tags from "@/components/Tags";
import { PageTitle } from "@/components/ui/ui";

// Figma ItineraryPage-1: "Your AI-Crafted Journey", every day hour by hour.
export default function TripItineraryPage() {
  const { stored, photosLoading, isOwner } = useTrip();
  const { trip, photos } = stored;
  const [editing, setEditing] = useState<"hand" | "ai" | null>(null);
  const [notice, setNotice] = useState({ text: "", isError: false });
  const heading = useRef<HTMLHeadingElement>(null);
  const wasEditing = useRef<typeof editing>(null);

  // After editing, bring the reader (and the keyboard) back to the top.
  useEffect(() => {
    if (wasEditing.current && !editing) heading.current?.focus();
    wasEditing.current = editing;
  }, [editing]);

  function startEditing(how: "hand" | "ai") {
    setNotice({ text: "", isError: false });
    setEditing(how);
  }

  if (editing && isOwner) {
    const Editor = editing === "ai" ? AiEdit : EditItinerary;
    return (
      <article className="mx-auto max-w-6xl">
        <PageTitle>Your AI-Crafted Journey</PageTitle>
        <Editor
          onDone={(message) => {
            setNotice({ text: message, isError: false });
            setEditing(null);
          }}
        />
      </article>
    );
  }

  return (
    <article className="mx-auto max-w-6xl">
      <PageTitle>Your AI-Crafted Journey</PageTitle>

      <header className="mt-10">
        <p
          role="status"
          className={`mb-6 rounded-xl p-4 font-lato empty:hidden print:hidden ${
            notice.isError ? "bg-red-50 text-red-800" : "bg-green-50 text-green-900"
          }`}
        >
          {notice.text}
        </p>
        <div className="flex items-start justify-between gap-4">
          <h2
            ref={heading}
            tabIndex={-1}
            className="scroll-mt-40 font-montserrat text-2xl font-semibold text-black outline-none md:text-4xl"
          >
            {trip.title}
          </h2>
          <ItineraryMenu
            onEdit={() => startEditing("hand")}
            onAskAi={() => startEditing("ai")}
            onMessage={(text, isError = false) => setNotice({ text, isError })}
          />
        </div>
        <Tags tags={trip.tags} />
        <p className="mt-5 font-montserrat text-lg leading-relaxed text-black">{trip.summary}</p>
      </header>

      <ol className="mt-10 space-y-8">
        {trip.days.map((day) => (
          <li
            key={day.dayNumber}
            className="grid gap-4 print:break-inside-avoid print:grid-cols-[1fr_150px] print:items-start xl:grid-cols-[1fr_240px] xl:items-start xl:gap-6"
          >
            <DayPlan day={day} />

            <TripPhoto
              photo={photos[day.imageQuery]}
              loading={photosLoading}
              className="aspect-[21/9] w-full rounded-3xl ring-1 ring-black/20 print:aspect-square print:ring-0 xl:aspect-square"
              sizes="(max-width: 1280px) 100vw, 240px"
            />
          </li>
        ))}
      </ol>

      <p className="mt-8 hidden text-center font-lato text-sm text-gray-700 print:block">Planned with GlobeGenius</p>

      <div className="mt-12 flex flex-wrap justify-center gap-4 print:hidden">
        {isOwner && (
          <TweakMenu onEdit={() => startEditing("hand")} onAskAi={() => startEditing("ai")} className="w-full max-w-xs" />
        )}
        <ShareTripButton className="w-full max-w-xs" />
        <SaveTripButton className="w-full max-w-xs" />
      </div>
    </article>
  );
}
