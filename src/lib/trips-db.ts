// Reading and writing saved trips in Firestore.
// Layout (matches firestore.rules): users/{userId}/trips/{tripId}
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  addDoc,
  updateDoc,
} from "firebase/firestore";
import { db } from "@/firebase/config";
import type { StoredTrip } from "./trip-store";
import type { Trip } from "./trip-types";

export type SavedTrip = StoredTrip & {
  id: string;
  ownerId: string;
  shared: boolean;
  savedAt: Date;
};

function tripsOf(userId: string) {
  return collection(db, "users", userId, "trips");
}

// Firestore rejects `undefined` values, so remove them with a JSON round trip.
function plain<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

/** Saves a trip to the signed-in user's account and returns its new id. */
export async function saveTrip(userId: string, stored: StoredTrip): Promise<string> {
  const ref = await addDoc(tripsOf(userId), {
    ownerId: userId,
    title: stored.trip.title,
    shared: false,
    createdAt: serverTimestamp(),
    trip: plain(stored.trip),
    request: plain(stored.request),
    photos: plain(stored.photos),
  });
  return ref.id;
}

/** Turns a trip's link on or off. Only the owner may (see firestore.rules). */
export async function setTripShared(userId: string, tripId: string, shared: boolean): Promise<void> {
  await updateDoc(doc(tripsOf(userId), tripId), { shared });
}

/** Replaces a saved trip with its edited version. */
export async function updateTrip(userId: string, tripId: string, trip: Trip): Promise<void> {
  await updateDoc(doc(tripsOf(userId), tripId), { title: trip.title, trip: plain(trip) });
}

/** All of a user's saved trips, newest first. Only the owner may list them. */
export async function listTrips(userId: string): Promise<SavedTrip[]> {
  const snap = await getDocs(query(tripsOf(userId), orderBy("createdAt", "desc")));
  return snap.docs.map((d) => fromDoc(d.id, d.data()));
}

/** One trip: works for its owner, or for anyone while it is shared. */
export async function getTrip(ownerId: string, tripId: string): Promise<SavedTrip | null> {
  const snap = await getDoc(doc(tripsOf(ownerId), tripId));
  return snap.exists() ? fromDoc(snap.id, snap.data()) : null;
}

export async function deleteTrip(userId: string, tripId: string): Promise<void> {
  await deleteDoc(doc(tripsOf(userId), tripId));
}

function fromDoc(id: string, data: Record<string, unknown>): SavedTrip {
  const created = data.createdAt instanceof Timestamp ? data.createdAt.toDate() : new Date();
  return {
    id,
    ownerId: String(data.ownerId),
    shared: data.shared === true,
    savedAt: created,
    createdAt: created.getTime(),
    trip: data.trip as SavedTrip["trip"],
    request: (data.request ?? { destinations: [] }) as SavedTrip["request"],
    photos: (data.photos ?? {}) as SavedTrip["photos"],
    savedAs: { ownerId: String(data.ownerId), tripId: id },
  };
}

/** Turns a Firebase error into a sentence for the user. */
export function describeDbError(err: unknown): string {
  const code = (err as { code?: string })?.code ?? "";
  console.error("[firestore]", err);
  if (code === "permission-denied") return "You don't have permission to see this trip. It may be private.";
  if (code === "unavailable") return "You seem to be offline. Check your connection and try again.";
  return "Something went wrong talking to the database. Please try again.";
}
