// Keeps freshly generated (not yet saved) trips in the browser tab.
//
// The AI runs once per trip. The result is kept in sessionStorage so you can
// move between Overview, Detailed Itinerary and the other trip pages, or
// refresh, without waiting for (or using free AI quota on) the same trip again.
// sessionStorage is cleared when the tab closes; saving moves a trip to Firestore.
import type { Photo } from "@/app/actions/photos";
import type { Trip, TripRequest } from "./trip-types";

export type PhotoMap = Record<string, Photo | null>; // image query -> photo

export type StoredTrip = {
  trip: Trip;
  request: TripRequest;
  photos: PhotoMap;
  createdAt: number; // ms since 1970
  savedAs?: { ownerId: string; tripId: string }; // set once saved to Firestore
};

const PREFIX = "gg-trip-";

export function saveLocalTrip(data: StoredTrip): string {
  const id = crypto.randomUUID();
  write(id, data);
  return id;
}

export function loadLocalTrip(id: string): StoredTrip | null {
  try {
    const raw = sessionStorage.getItem(PREFIX + id);
    return raw ? (JSON.parse(raw) as StoredTrip) : null;
  } catch {
    return null;
  }
}

export function updateLocalTrip(id: string, patch: Partial<StoredTrip>) {
  const current = loadLocalTrip(id);
  if (current) write(id, { ...current, ...patch });
}

function write(id: string, data: StoredTrip) {
  try {
    sessionStorage.setItem(PREFIX + id, JSON.stringify(data));
  } catch {
    // Storage full or blocked (e.g. private mode): the trip still works
    // for this page view, it just won't survive a refresh.
  }
}
