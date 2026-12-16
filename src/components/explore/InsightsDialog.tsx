"use client";

import { forwardRef, type MouseEvent } from "react";
import Link from "next/link";
import { XMarkIcon } from "@heroicons/react/24/outline";
import type { ExploreDestination } from "@/lib/trip-types";
import TripInsightsPanel from "@/components/trip/TripInsightsPanel";
import { buttonPrimary } from "@/components/ui/ui";
import { planUrl } from "@/lib/trip-helpers";

// Figma Beaches pop-up: the insights card for one destination. A native
// <dialog> keeps keyboard focus inside and closes with Escape.
const InsightsDialog = forwardRef<
  HTMLDialogElement,
  { destination: ExploreDestination | null; tag?: string }
>(function InsightsDialog({ destination, tag }, ref) {
  function closeOnBackdrop(e: MouseEvent<HTMLDialogElement>) {
    if (e.target === e.currentTarget) e.currentTarget.close();
  }

  const place = destination ? `${destination.name}, ${destination.country}` : "";

  return (
    <dialog
      ref={ref}
      aria-label={place ? `${place} insights` : "Destination insights"}
      onClick={closeOnBackdrop}
      className="m-auto max-h-[92vh] w-[min(56rem,94vw)] overflow-y-auto rounded-2xl bg-transparent p-0 backdrop:bg-black/50"
    >
      {destination && (
        <div className="relative">
          <form method="dialog" className="absolute right-3 top-3 z-10">
            <button className="rounded-full bg-white p-1.5 text-navy shadow hover:bg-sky">
              <XMarkIcon className="h-6 w-6" aria-hidden="true" />
              <span className="sr-only">Close</span>
            </button>
          </form>
          {/* key: start fresh (empty converter) for each destination */}
          <TripInsightsPanel
            key={place}
            insights={destination}
            place={place}
            budgetNote={`for a ${destination.idealDays} day trip`}
            className=""
          />
          <div className="-mt-4 flex flex-col items-center gap-4 rounded-b-xl bg-sky px-4 pb-8 text-center">
            <p className="font-montserrat text-navy">
              Recommended length:{" "}
              <strong className="font-semibold">
                {destination.idealDays} day{destination.idealDays === 1 ? "" : "s"}
              </strong>
            </p>
            <Link
              href={planUrl({ destinations: [place], tag }, destination.idealDays)}
              className={buttonPrimary}
            >
              Plan a trip to {destination.name}
            </Link>
          </div>
        </div>
      )}
    </dialog>
  );
});

export default InsightsDialog;
