"use client";

import dynamic from "next/dynamic";
import { hasLocation } from "@/lib/trip-helpers";
import type { Trip } from "@/lib/trip-types";
import type { PickedStop } from "./LeafletMap";

// Leaflet needs the browser's `window`, so the real map only loads in the
// browser (ssr: false). Until then a grey box of the same size shows.
const LeafletMap = dynamic(() => import("./LeafletMap"), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-sky" />,
});

export default function TripMap({
  trip,
  picked,
  onPick,
  className = "",
}: {
  trip: Trip;
  picked: PickedStop | null;
  onPick: (stop: PickedStop | null) => void;
  className?: string;
}) {
  const stopCount = trip.days.reduce((n, d) => n + d.stops.filter(hasLocation).length, 0);
  return (
    <div
      role="region"
      aria-label={`Map of ${stopCount} stops on this trip. The same places are listed in the daily plan.`}
      className={`relative z-0 overflow-hidden rounded-2xl ring-1 ring-line ${className}`}
    >
      <LeafletMap trip={trip} picked={picked} onPick={onPick} />
    </div>
  );
}
