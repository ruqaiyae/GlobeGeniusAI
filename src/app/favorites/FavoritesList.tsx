"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { useAuth } from "@/hooks/useAuth";
import FavoriteCard from "@/components/FavoriteCard";
import { buttonOutline, buttonPrimary, ErrorMessage, PageTitle, Spinner } from "@/components/ui/ui";
import { deleteTrip, describeDbError, listTrips, type SavedTrip } from "@/lib/trips-db";
import { isDemoUser, restoreDemoTrips } from "@/lib/demo";

const SORTS = {
  recent: { label: "Most Recent", compare: (a: SavedTrip, b: SavedTrip) => b.createdAt - a.createdAt },
  oldest: { label: "Oldest First", compare: (a: SavedTrip, b: SavedTrip) => a.createdAt - b.createdAt },
  az: { label: "A to Z", compare: (a: SavedTrip, b: SavedTrip) => a.trip.title.localeCompare(b.trip.title) },
  za: { label: "Z to A", compare: (a: SavedTrip, b: SavedTrip) => b.trip.title.localeCompare(a.trip.title) },
};
type SortKey = keyof typeof SORTS;

// Figma Favorites: "Your Travel Wishlist". For anyone signed in, the shared
// demo account included; each person sees only their own trips (the
// Firestore rules enforce this).
export default function FavoritesList() {
  const { user, loading: authLoading } = useAuth();
  const [trips, setTrips] = useState<SavedTrip[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortKey>("recent");
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");

  const signedIn = !!user;
  const isDemo = isDemoUser(user);

  const load = useCallback(async () => {
    if (!user) return;
    setStatus("loading");
    try {
      // Demo account: put back any sample trip a visitor removed.
      if (isDemoUser(user)) await restoreDemoTrips(user);
      setTrips(await listTrips(user.uid));
      setStatus("ready");
    } catch (err) {
      setError(describeDbError(err));
      setStatus("error");
    }
  }, [user]);

  useEffect(() => {
    void load();
  }, [load]);

  const shown = useMemo(() => {
    const words = search.toLowerCase().split(/\s+/).filter(Boolean);
    return trips
      .filter((t) => {
        const text = [t.trip.title, ...t.trip.destinations, ...t.trip.tags.map((tag) => tag.label)]
          .join(" ")
          .toLowerCase();
        return words.every((w) => text.includes(w));
      })
      .sort(SORTS[sort].compare);
  }, [trips, search, sort]);

  async function remove(t: SavedTrip) {
    if (!user) return;
    // Removing deletes the saved trip for good, so ask first. The demo
    // account's sample trips ("sample-paris", ...) are put back later.
    const isSample = isDemo && t.id.startsWith("sample-");
    const warning = isSample ? "This sample trip will come back on the next visit." : "This can't be undone.";
    if (!window.confirm(`Remove "${t.trip.title}" from your favorites? ${warning}`)) return;
    setRemovingId(t.id);
    setNotice("");
    try {
      await deleteTrip(user.uid, t.id);
      setTrips((list) => list.filter((x) => x.id !== t.id));
      setNotice(`Removed "${t.trip.title}".`);
    } catch (err) {
      setNotice(describeDbError(err));
    } finally {
      setRemovingId(null);
    }
  }

  // Waiting for Firebase to say who is signed in
  if (authLoading) {
    return (
      <main className="min-h-[60vh] px-4 py-16">
        <Spinner label="Checking your account" />
      </main>
    );
  }

  // Signed out
  if (!signedIn) {
    return (
      <main className="mx-auto min-h-[60vh] max-w-xl px-4 py-16 text-center">
        <PageTitle>Your Travel Wishlist</PageTitle>
        <p className="mt-6 font-lato text-lg text-gray-800">
          Sign in or create a free account to save trips and find them here.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link href="/sign-in?next=%2Ffavorites" className={buttonPrimary}>
            Sign In
          </Link>
          <Link href="/sign-up?next=%2Ffavorites" className={buttonOutline}>
            Create Free Account
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-4 pb-20 pt-10 sm:px-8">
      <PageTitle>Your Travel Wishlist</PageTitle>

      {isDemo && (
        <p className="mx-auto mt-4 max-w-2xl rounded-xl bg-white px-4 py-3 text-center font-lato text-gray-800 ring-1 ring-black/10">
          You&apos;re using the shared demo account, so other visitors can see trips saved here. The
          sample trips come back if they&apos;re removed.{" "}
          <Link href="/sign-up?next=%2Ffavorites" className="font-semibold text-navy underline">
            Create a free account
          </Link>{" "}
          for a private wishlist.
        </p>
      )}

      {status === "loading" && <Spinner label="Loading your favorites" />}

      {status === "error" && (
        <div className="mt-10">
          <ErrorMessage message={error} onRetry={() => void load()} />
        </div>
      )}

      {status === "ready" && trips.length === 0 && (
        <section className="mx-auto mt-16 max-w-md text-center">
          <h2 className="font-montserrat text-2xl font-semibold text-navy">No Favorites Yet!</h2>
          <p className="mt-3 font-lato text-lg text-gray-800">Start exploring and save itineraries you love.</p>
          <Link href="/explore" className={`${buttonPrimary} mt-8`}>
            Explore Destinations
          </Link>
        </section>
      )}

      {status === "ready" && trips.length > 0 && (
        <>
          {/* Search and sort (Figma) */}
          <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
            <div className="relative w-full sm:w-80">
              <label htmlFor="favorites-search" className="sr-only">
                Search Destinations
              </label>
              <MagnifyingGlassIcon
                className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-500"
                aria-hidden="true"
              />
              <input
                id="favorites-search"
                type="search"
                placeholder="Search Destinations"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-gray-300 bg-white py-2.5 pl-10 pr-4 font-montserrat text-black placeholder-gray-500 focus:border-blue-900 focus:outline-none"
              />
            </div>
            <div className="flex items-center gap-2">
              <label htmlFor="favorites-sort" className="font-montserrat font-medium text-gray-800">
                Sort by
              </label>
              <select
                id="favorites-sort"
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                className="rounded-xl border border-gray-300 bg-white px-3 py-2.5 font-montserrat text-black focus:border-blue-900 focus:outline-none"
              >
                {Object.entries(SORTS).map(([key, s]) => (
                  <option key={key} value={key}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <p aria-live="polite" className="mt-4 min-h-6 font-lato text-gray-700">
            {notice ||
              (search ? `${shown.length} of ${trips.length} trips match "${search}".` : `${trips.length} saved trips.`)}
          </p>

          {shown.length === 0 ? (
            <p className="mt-10 text-center font-lato text-lg text-gray-800">
              No saved trips match your search.{" "}
              <button type="button" onClick={() => setSearch("")} className="font-semibold text-navy underline">
                Clear search
              </button>
            </p>
          ) : (
            <ul className="mt-6 grid justify-items-center gap-8 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {shown.map((t) => {
                const photo = t.photos[t.trip.heroImageQuery];
                return (
                  <li key={t.id} className="flex w-full justify-center">
                    <FavoriteCard
                      title={t.trip.title}
                      tags={t.trip.tags}
                      savedOn={t.savedAt}
                      imageUrl={photo?.url}
                      imageAlt={photo?.alt}
                      previewHref={`/trip/${t.ownerId}/${t.id}`}
                      onRemove={() => void remove(t)}
                      removing={removingId === t.id}
                    />
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </main>
  );
}
