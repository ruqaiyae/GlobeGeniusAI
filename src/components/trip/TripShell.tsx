"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { getPhotos } from "@/app/actions/photos";
import { loadLocalTrip, updateLocalTrip, type StoredTrip } from "@/lib/trip-store";
import { describeDbError, getTrip, updateTrip } from "@/lib/trips-db";
import { photoRequestsFor } from "@/lib/trip-helpers";
import type { Trip } from "@/lib/trip-types";
import { buttonOutline, buttonPrimary, ErrorMessage, Spinner } from "@/components/ui/ui";
import { TripContext, type TripSource } from "./TripContext";
import TripTabs from "./TripTabs";

// Loads the trip for /trip/[owner]/[tripId]/..., fetches its photos, and
// puts the tabs above the page. owner is "local" for a fresh trip kept in
// this tab, otherwise the Firebase user id of the person who saved it.
export default function TripShell({ children }: { children: ReactNode }) {
  const params = useParams<{ owner: string; tripId: string }>();
  const { user, loading: authLoading } = useAuth();

  const source: TripSource = useMemo(
    () =>
      params.owner === "local"
        ? { kind: "local", id: params.tripId }
        : { kind: "saved", ownerId: params.owner, tripId: params.tripId },
    [params.owner, params.tripId],
  );
  const basePath = `/trip/${params.owner}/${params.tripId}`;

  const [stored, setStored] = useState<StoredTrip | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "missing" | "error">("loading");
  const [error, setError] = useState("");
  const [photosLoading, setPhotosLoading] = useState(false);

  const load = useCallback(async () => {
    setStatus("loading");
    if (source.kind === "local") {
      const local = loadLocalTrip(source.id);
      setStored(local);
      setStatus(local ? "ready" : "missing");
      return;
    }
    // Saved trips: wait until Firebase knows who is signed in, because the
    // owner can open a private trip but other people only a shared one.
    if (authLoading) return;
    try {
      const saved = await getTrip(source.ownerId, source.tripId);
      setStored(saved);
      setStatus(saved ? "ready" : "missing");
    } catch (err) {
      setError(describeDbError(err));
      setStatus("error");
    }
  }, [source, authLoading]);

  useEffect(() => {
    void load();
  }, [load]);

  // Name the browser tab after the trip.
  const title = stored?.trip.title;
  useEffect(() => {
    if (title) document.title = `${title} | Globe Genius`;
  }, [title]);

  // Fetch any photos the trip does not have yet (new trips have none, and
  // ones that couldn't be found last time are worth another try).
  useEffect(() => {
    if (!stored) return;
    const missing = photoRequestsFor(stored.trip).filter((r) => !stored.photos[r.query]);
    if (missing.length === 0) return;
    let cancelled = false;
    setPhotosLoading(true);
    getPhotos(missing)
      .then((results) => {
        if (cancelled) return;
        const photos = { ...stored.photos };
        missing.forEach((r, i) => (photos[r.query] = results[i] ?? null));
        setStored((s) => (s ? { ...s, photos } : s));
        if (source.kind === "local") updateLocalTrip(source.id, { photos });
      })
      .catch(() => {
        // The trip works without them; cards that need a photo stay hidden.
      })
      .finally(() => !cancelled && setPhotosLoading(false));
    return () => {
      cancelled = true;
    };
    // Only re-run when a different trip loads, not when photos arrive.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stored?.trip, source]);

  const markSaved = useCallback(
    (savedAs: { ownerId: string; tripId: string }) => {
      setStored((s) => (s ? { ...s, savedAs } : s));
      if (source.kind === "local") updateLocalTrip(source.id, { savedAs });
    },
    [source],
  );

  // Saves an edited trip wherever it lives: Firestore, this browser tab, or both.
  const savedAs = stored?.savedAs;
  const saveEdits = useCallback(
    async (trip: Trip): Promise<string | null> => {
      const inMyFavorites = !!savedAs && savedAs.ownerId === user?.uid;
      if (source.kind === "saved" && !inMyFavorites) {
        return "Please sign in again to save your changes to this trip.";
      }
      // A fresh trip that was also saved has two copies; keep them the same.
      let copy = inMyFavorites ? savedAs : undefined;
      if (copy) {
        try {
          await updateTrip(copy.ownerId, copy.tripId, trip);
        } catch (err) {
          console.error("[edit]", err);
          const gone = (err as { code?: string })?.code === "not-found";
          if (source.kind === "saved" || !gone) {
            return gone
              ? "This trip was removed from Favorites, so it can't be changed any more."
              : "Couldn't save your changes. Please check your connection and try again.";
          }
          copy = undefined; // removed from Favorites, but still open in this tab
        }
      }
      setStored((s) => (s ? { ...s, trip, savedAs: copy } : s));
      if (source.kind === "local") updateLocalTrip(source.id, { trip, savedAs: copy });
      return null;
    },
    [source, savedAs, user],
  );

  if (status === "loading") {
    return (
      <main className="min-h-[60vh] px-4 py-16">
        <Spinner label="Loading your trip" />
      </main>
    );
  }

  if (status === "missing" || status === "error" || !stored) {
    return (
      <main className="min-h-[60vh] px-4 py-16">
        <ErrorMessage
          page
          message={
            status === "error"
              ? error
              : source.kind === "local"
                ? "This trip was only kept in the browser tab it was planned in, and it isn't here any more. Plan it again, or save trips to keep them."
                : "We couldn't find this trip. It may have been removed, or its owner may have stopped sharing it."
          }
          onRetry={status === "error" ? () => void load() : undefined}
        >
          <Link href="/" className={status === "error" ? buttonOutline : buttonPrimary}>
            Plan a new trip
          </Link>
        </ErrorMessage>
      </main>
    );
  }

  const isOwner = source.kind === "local" || user?.uid === source.ownerId;

  return (
    <TripContext.Provider value={{ stored, source, basePath, photosLoading, isOwner, markSaved, saveEdits }}>
      <div className="min-h-[70vh] px-4 pb-16 pt-6 sm:px-8 lg:px-12 print:p-0">
        <TripTabs basePath={basePath} />
        <main id="trip-content" className="min-w-0 pt-8 print:p-0">
          {children}
        </main>
      </div>
    </TripContext.Provider>
  );
}
