// The shared demo account behind "Continue as Guest".
//
// Everyone who clicks "Continue as Guest" signs into the same email and
// password account, which you create once in the Firebase console. Its
// details come from NEXT_PUBLIC_DEMO_EMAIL and NEXT_PUBLIC_DEMO_PASSWORD.
// They are sent to the browser, so anyone could find them: only ever use a
// password made just for this demo.
//
// Sample trips live in src/data/demo-trips.json. Whenever the demo account
// signs in or opens Favorites, any sample a visitor deleted is put back.
// Trips visitors save themselves are left alone.
import { signInWithEmailAndPassword, type User } from "firebase/auth";
import { doc, getDoc, setDoc, Timestamp } from "firebase/firestore";
import { auth, db } from "@/firebase/config";
import type { PhotoMap } from "./trip-store";
import type { Trip, TripRequest } from "./trip-types";

type SampleTrip = { id: string; request: TripRequest; trip: Trip; photos: PhotoMap };

const DEMO_EMAIL = process.env.NEXT_PUBLIC_DEMO_EMAIL ?? "";
const DEMO_PASSWORD = process.env.NEXT_PUBLIC_DEMO_PASSWORD ?? "";

// The date shown as "Saved on" for the samples. Older than anything a
// visitor saves, so "Most Recent" lists visitors' trips first.
const SAMPLE_SAVED_AT = Timestamp.fromDate(new Date("2026-01-01T12:00:00Z"));

export const demoConfigured = Boolean(DEMO_EMAIL && DEMO_PASSWORD);

export function isDemoUser(user: User | null | undefined): boolean {
  return !!user && demoConfigured && user.email?.toLowerCase() === DEMO_EMAIL.toLowerCase();
}

/** Signs into the demo account and puts back any missing sample trips. */
export async function signInDemo(): Promise<void> {
  if (!demoConfigured) throw new DemoError("The demo account isn't set up yet.");
  const { user } = await signInWithEmailAndPassword(auth, DEMO_EMAIL, DEMO_PASSWORD);
  // Already signed in at this point, so a hiccup here shouldn't keep the
  // visitor out. Opening Favorites tries again.
  await restoreDemoTrips(user).catch((err) => console.error("[demo] restore failed", err));
}

/**
 * Re-adds any sample trip that is missing. Each sample has a fixed id
 * (e.g. "sample-paris"), so this only ever creates the ones that are gone
 * and never touches trips visitors saved.
 */
export async function restoreDemoTrips(user: User): Promise<void> {
  if (!isDemoUser(user)) return;
  // Loaded only when needed, so other visitors never download the samples.
  const samples = (await import("@/data/demo-trips.json")).default as unknown as SampleTrip[];
  await Promise.all(
    samples.map(async (sample) => {
      const ref = doc(db, "users", user.uid, "trips", sample.id);
      if ((await getDoc(ref)).exists()) return;
      await setDoc(ref, {
        ownerId: user.uid,
        title: sample.trip.title,
        shared: false,
        createdAt: SAMPLE_SAVED_AT,
        trip: sample.trip,
        request: sample.request,
        photos: sample.photos,
      });
    }),
  );
}

export class DemoError extends Error {}

/** Turns a demo sign-in problem into a sentence for the page. */
export function describeDemoError(err: unknown): string {
  if (err instanceof DemoError) return err.message;
  const code = (err as { code?: string })?.code ?? "";
  if (code === "auth/invalid-credential" || code === "auth/user-not-found" || code === "auth/wrong-password") {
    return "The demo account details don't match. It may need to be set up again.";
  }
  if (code === "auth/network-request-failed") return "You seem to be offline. Check your connection and try again.";
  if (code === "auth/too-many-requests") return "Too many sign-in attempts. Please wait a minute and try again.";
  return "Couldn't open the demo right now. Please try again.";
}
