"use client";

import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { PhotoIcon, ShareIcon } from "@heroicons/react/24/outline";
import { useSavedTrips } from "@/hooks/useSavedTrips";
import PhotoCredit from "@/components/PhotoCredit";
import SignedOutPrompt from "@/components/SignedOutPrompt";
import ShareDialog, { type ShareDialogHandle } from "@/components/trip/ShareDialog";
import { buttonOutline, buttonPrimary, ErrorMessage, PageTitle, Spinner } from "@/components/ui/ui";
import { formatRange, todayIso } from "@/lib/trip-helpers";
import type { SavedTrip } from "@/lib/trips-db";

// The same saved trips as Favorites, but as a travel calendar: what's coming
// up, what's been, and who can see each one. Not in Figma; approved separately.
const FILTERS = { upcoming: "Upcoming", past: "Past", all: "All" };
type Filter = keyof typeof FILTERS;

const startOf = (t: SavedTrip) => t.trip.days[0]?.date ?? null;
const endOf = (t: SavedTrip) => t.trip.days[t.trip.days.length - 1]?.date ?? null;

/**
 * Upcoming: soonest first, then trips without dates. Past: latest first.
 * Dates are "YYYY-MM-DD", so comparing them as text also compares them in time.
 */
function sortByTravelDate(trips: SavedTrip[]) {
  const today = todayIso();
  const isPast = (t: SavedTrip) => (endOf(t) ?? "9999") < today; // a trip under way still counts as upcoming
  const upcoming = trips
    .filter((t) => !isPast(t))
    .sort((a, b) => (startOf(a) ?? "9999").localeCompare(startOf(b) ?? "9999"));
  const past = trips.filter(isPast).sort((a, b) => (startOf(b) ?? "").localeCompare(startOf(a) ?? ""));
  return { upcoming, past, all: [...upcoming, ...past] };
}

export default function ItinerariesList() {
  const { user, authLoading, isDemo, trips, setTrips, status, error, reload } = useSavedTrips();
  const [filter, setFilter] = useState<Filter>("upcoming");
  const lists = useMemo(() => sortByTravelDate(trips), [trips]);
  const shown = lists[filter];

  if (authLoading) {
    return (
      <main className="min-h-[60vh] px-4 py-16">
        <Spinner label="Checking your account" />
      </main>
    );
  }

  if (!user) {
    return (
      <SignedOutPrompt
        title="Your Itineraries"
        text="Sign in or create a free account to see your saved trips by travel date."
        next="/itineraries"
      />
    );
  }

  return (
    <main className="mx-auto min-h-[60vh] max-w-4xl px-4 pb-20 pt-10 sm:px-8">
      <PageTitle>Your Itineraries</PageTitle>
      <p className="mt-3 text-center font-lato text-lg text-gray-800">
        Every trip you&apos;ve saved, sorted by travel date.
      </p>
      {isDemo && (
        <p className="mx-auto mt-4 max-w-2xl rounded-xl bg-white px-4 py-3 text-center font-lato text-gray-800 ring-1 ring-black/10">
          You&apos;re using the shared demo account, so other visitors can see trips saved here.{" "}
          <Link href="/sign-up?next=%2Fitineraries" className="font-semibold text-navy underline">
            Create a free account
          </Link>{" "}
          for private trips.
        </p>
      )}

      {status === "loading" && <Spinner label="Loading your itineraries" />}

      {status === "error" && (
        <div className="mt-10">
          <ErrorMessage message={error} onRetry={reload} />
        </div>
      )}

      {status === "ready" && trips.length === 0 && (
        <section className="mx-auto mt-16 max-w-md text-center">
          <h2 className="font-montserrat text-2xl font-semibold text-navy">No Itineraries Yet</h2>
          <p className="mt-3 font-lato text-lg text-gray-800">Plan a trip and save it, and it will show up here.</p>
          <Link href="/" className={`${buttonPrimary} mt-8`}>
            Plan a trip
          </Link>
        </section>
      )}

      {status === "ready" && trips.length > 0 && (
        <>
          <div role="group" aria-label="Show trips" className="mt-8 flex flex-wrap justify-center gap-2 sm:gap-3">
            {(Object.keys(FILTERS) as Filter[]).map((key) => (
              <button
                key={key}
                type="button"
                aria-pressed={filter === key}
                onClick={() => setFilter(key)}
                className={`cursor-pointer rounded-full border border-navy px-3 py-2 font-montserrat text-sm font-medium transition sm:px-5 sm:text-base ${
                  filter === key ? "bg-navy text-white" : "bg-white text-navy hover:bg-gray-100"
                }`}
              >
                {FILTERS[key]} ({lists[key].length})
              </button>
            ))}
          </div>

          {shown.length === 0 ? (
            <p role="status" className="mt-12 text-center font-lato text-lg text-gray-800">
              {filter === "past" ? "No past trips yet." : "No upcoming trips. Time to plan one!"}
            </p>
          ) : (
            <ul className="mt-8 space-y-5">
              {shown.map((t) => (
                <TripRow
                  key={t.id}
                  saved={t}
                  onSharedChange={(shared) =>
                    setTrips((list) => list.map((x) => (x.id === t.id ? { ...x, shared } : x)))
                  }
                />
              ))}
            </ul>
          )}
        </>
      )}
    </main>
  );
}

function TripRow({ saved, onSharedChange }: { saved: SavedTrip; onSharedChange: (shared: boolean) => void }) {
  const share = useRef<ShareDialogHandle>(null);
  const { trip, photos, shared } = saved;
  const photo = photos[trip.heroImageQuery];
  const dates = formatRange(startOf(saved), endOf(saved)) ?? "No dates chosen";
  const dayCount = `${trip.days.length} ${trip.days.length === 1 ? "day" : "days"}`;

  return (
    <li className="grid gap-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5 sm:grid-cols-[160px_1fr] sm:gap-6">
      <div>
        <div className="relative aspect-[16/9] overflow-hidden rounded-xl bg-gray-200 sm:aspect-[4/3]">
          {photo ? (
            <Image
              src={photo.url}
              alt=""
              fill
              unoptimized
              sizes="(max-width: 640px) 100vw, 160px"
              className="object-cover"
            />
          ) : (
            <span className="flex h-full items-center justify-center">
              <PhotoIcon className="h-10 w-10 text-gray-400" aria-hidden="true" />
            </span>
          )}
        </div>
        {photo && <PhotoCredit photo={photo} className="mt-1" />}
      </div>
      <div className="flex flex-col items-start">
        <h2 className="font-montserrat text-xl font-semibold text-black">{trip.title}</h2>
        <p className="mt-1 font-lato text-gray-800">
          {dates} · {dayCount}
        </p>
        <p
          className={`mt-2 rounded-full px-3 py-1 font-lato text-sm font-bold ${
            shared ? "bg-green-100 text-green-900" : "bg-gray-200 text-gray-800"
          }`}
        >
          {shared ? "Shared by link" : "Private"}
        </p>
        <div className="mt-auto flex flex-wrap gap-3 pt-4">
          <Link href={`/trip/${saved.ownerId}/${saved.id}`} aria-label={`Open ${trip.title}`} className={buttonPrimary}>
            Open
          </Link>
          <button
            type="button"
            aria-label={`Share ${trip.title}`}
            onClick={() => share.current?.open()}
            className={buttonOutline}
          >
            <ShareIcon className="h-5 w-5" aria-hidden="true" />
            Share
          </button>
        </div>
      </div>
      <ShareDialog ref={share} stored={saved} onSharedChange={onSharedChange} />
    </li>
  );
}
