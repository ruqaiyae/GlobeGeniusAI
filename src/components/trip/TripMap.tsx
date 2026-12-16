"use client";

import dynamic from "next/dynamic";
import { hasLocation } from "@/lib/trip-helpers";
import type { Trip } from "@/lib/trip-types";

// Leaflet needs the browser's `window`, so the real map only loads in the
// browser (ssr: false). Until then a grey box of the same size shows.
const LeafletMap = dynamic(() => import("./LeafletMap"), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-gray-200" />,
});

export default function TripMap({ trip, className = "" }: { trip: Trip; className?: string }) {
  const stopCount = trip.days.reduce((n, d) => n + d.stops.filter(hasLocation).length, 0);
  return (
    <div
      role="region"
      aria-label={`Map of ${stopCount} stops on this trip. The same places are listed in the daily plan.`}
      className={`relative z-0 overflow-hidden rounded-2xl ring-1 ring-black/10 ${className}`}
    >
      <LeafletMap trip={trip} />
    </div>
  );
}
