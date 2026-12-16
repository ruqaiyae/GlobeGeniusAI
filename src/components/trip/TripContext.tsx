"use client";

import { createContext, useContext } from "react";
import type { StoredTrip } from "@/lib/trip-store";
import type { Trip } from "@/lib/trip-types";

// Shared by every trip page (Overview, Detailed Itinerary, ...), so the trip
// is loaded once by TripShell and each page just reads it.
export type TripSource =
  | { kind: "local"; id: string } // fresh trip kept in this browser tab
  | { kind: "saved"; ownerId: string; tripId: string }; // saved in Firestore

export type TripContextValue = {
  stored: StoredTrip;
  source: TripSource;
  basePath: string; // e.g. /trip/local/abc or /trip/<uid>/<tripId>
  photosLoading: boolean;
  isOwner: boolean; // true for local trips and for the owner of a saved trip
  markSaved: (savedAs: { ownerId: string; tripId: string }) => void;
  saveEdits: (trip: Trip) => Promise<string | null>; // a message if it failed, null if saved
};

export const TripContext = createContext<TripContextValue | null>(null);

export function useTrip(): TripContextValue {
  const value = useContext(TripContext);
  if (!value) throw new Error("useTrip must be used inside TripShell");
  return value;
}
