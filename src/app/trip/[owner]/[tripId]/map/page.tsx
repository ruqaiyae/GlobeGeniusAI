"use client";

import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { PhotoIcon } from "@heroicons/react/24/outline";
import { useTrip } from "@/components/trip/TripContext";
import type { PickedHighlight } from "@/components/trip/InteractiveLeafletMap";
import PhotoCredit from "@/components/PhotoCredit";
import { PageTitle, SectionTitle } from "@/components/ui/ui";
import { useWorkingPhotos } from "@/hooks/useWorkingPhotos";
import type { Highlight } from "@/lib/trip-types";

// Leaflet needs the browser's `window`, so the map only loads in the browser.
const InteractiveLeafletMap = dynamic(() => import("@/components/trip/InteractiveLeafletMap"), {
  ssr: false,
  loading: () => <div className="h-full w-full bg-sky motion-safe:animate-pulse" />,
});

// Figma OverviewPage-3: "Map Your Journey", a big map above a row of
// highlights. Pick a day to see only its stops, or a highlight to jump to it.
export default function TripMapPage() {
  const { stored, photosLoading } = useTrip();
  const { trip, photos } = stored;
  const { hasPhoto, markBroken } = useWorkingPhotos(photos, photosLoading);
  const highlights = trip.highlights.filter((h) => hasPhoto(h.imageQuery));
  const [day, setDay] = useState<number | null>(null);
  const [picked, setPicked] = useState<PickedHighlight | null>(null);
  const mapBox = useRef<HTMLDivElement>(null);

  function showDay(next: number | null) {
    setPicked(null);
    setDay(next);
  }

  function showHighlight(highlight: Highlight) {
    setPicked((last) => ({ highlight, pick: (last?.pick ?? 0) + 1 }));
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    mapBox.current?.scrollIntoView({ block: "center", behavior: smooth ? "smooth" : "auto" });
  }

  return (
    <article className="mx-auto max-w-6xl">
      <PageTitle>Map Your Journey</PageTitle>
      <h2 className="mt-4 text-center font-montserrat text-2xl font-semibold text-navy md:text-3xl">{trip.title}</h2>

      <div role="group" aria-label="Show stops for" className="mt-8 flex flex-wrap justify-center gap-2">
        {[null, ...trip.days.map((d) => d.dayNumber)].map((d) => (
          <button
            key={d ?? "all"}
            type="button"
            aria-pressed={day === d}
            onClick={() => showDay(d)}
            className={`cursor-pointer rounded-full border px-4 py-1.5 font-montserrat text-sm font-medium transition ${
              day === d ? "border-navy bg-ocean text-white" : "border-field text-navy hover:bg-sky"
            }`}
          >
            {d === null ? "All days" : `Day ${d}`}
          </button>
        ))}
      </div>

      <div
        ref={mapBox}
        role="region"
        aria-label="Map of your stops. The same places are listed in the Detailed Itinerary."
        className="relative z-0 mt-5 h-[60vh] min-h-80 overflow-hidden rounded-2xl ring-1 ring-line md:h-[594px] md:max-h-[75vh]"
      >
        <InteractiveLeafletMap trip={trip} day={day} picked={picked} />
      </div>
      <p className="mt-2 text-center font-lato text-muted">
        Choose a numbered stop to see what&apos;s planned there.
      </p>

      {highlights.length > 0 && (
        <section className="mt-12">
          <SectionTitle>Highlights</SectionTitle>
          <p className="mt-1 font-lato text-muted">Choose a place to find it on the map.</p>
          <ul className="mt-5 grid grid-cols-2 gap-6 sm:grid-cols-3 xl:grid-cols-6">
            {highlights.map((h) => {
              const photo = photos[h.imageQuery];
              return (
                <li key={h.name}>
                  <button
                    type="button"
                    onClick={() => showHighlight(h)}
                    className="group w-full cursor-pointer rounded-2xl text-center"
                  >
                    <span className="relative block aspect-[2/3] w-full overflow-hidden rounded-2xl bg-sky ring-1 ring-line">
                      {photo ? (
                        <Image
                          src={photo.url}
                          onError={() => markBroken(photo.url)}
                          alt=""
                          fill
                          unoptimized
                          sizes="(max-width: 640px) 50vw, 200px"
                          className="object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <span
                          className={`flex h-full items-center justify-center ${photosLoading ? "motion-safe:animate-pulse" : ""}`}
                        >
                          <PhotoIcon className="h-10 w-10 text-field" aria-hidden="true" />
                        </span>
                      )}
                    </span>
                    <span className="mt-2 block font-montserrat font-semibold text-navy group-hover:underline">
                      {h.name}
                    </span>
                  </button>
                  {photo && <PhotoCredit photo={photo} className="mt-1 text-center" />}
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </article>
  );
}
