// The shared demo account behind "Continue as Guest".
//
// Everyone who clicks "Continue as Guest" gets the same account, with every
// feature. It has no password: our server signs a short-lived pass to it
// (see src/app/actions/demo.ts). Firebase can't stop a signed-in visitor from
// changing the password or email, or deleting the account, through developer
// tools. With passes none of that can lock others out: the next guest still
// gets in, and Firebase recreates the account if it was deleted.
//
// Sample trips live in src/data/demo-trips.json. Whenever the demo account
// signs in or opens Favorites, any sample a visitor deleted is put back.
// Samples a visitor edited go back to the original at the next guest sign-in.
// Trips visitors save themselves are left alone.
import { signInWithCustomToken, type User } from "firebase/auth";
import { doc, getDoc, setDoc, Timestamp, updateDoc } from "firebase/firestore";
import { getDemoPass } from "@/app/actions/demo";
import { auth, db } from "@/firebase/config";
import { DEMO_UID } from "./demo-uid";
import type { PhotoMap } from "./trip-store";
import type { Trip, TripRequest } from "./trip-types";

type SampleTrip = { id: string; request: TripRequest; trip: Trip; photos: PhotoMap };

// The date shown as "Saved on" for the samples. Older than anything a
// visitor saves, so "Most Recent" lists visitors' trips first.
const SAMPLE_SAVED_AT = Timestamp.fromDate(new Date("2026-01-01T12:00:00Z"));

export function isDemoUser(user: User | null | undefined): boolean {
  return user?.uid === DEMO_UID;
}

/** Signs into the demo account and puts back any missing sample trips. */
export async function signInDemo(): Promise<void> {
  const pass = await getDemoPass();
  if (!pass.ok) throw new DemoError(pass.error);
  const { user } = await signInWithCustomToken(auth, pass.data);
  // Already signed in at this point, so a hiccup here shouldn't keep the
  // visitor out. Opening Favorites tries again.
  await restoreDemoTrips(user, { undoEdits: true }).catch((err) => console.error("[demo] restore failed", err));
}

/**
 * Re-adds any sample trip that is missing. Each sample has a fixed id
 * (e.g. "sample-paris"), so this never touches trips visitors saved.
 * undoEdits also puts the original text back in samples someone changed. It
 * is only used at sign-in, so a guest's own edits last while they look around.
 */
export async function restoreDemoTrips(user: User, { undoEdits = false } = {}): Promise<void> {
  if (!isDemoUser(user)) return;
  // Loaded only when needed, so other visitors never download the samples.
  const samples = (await import("@/data/demo-trips.json")).default as unknown as SampleTrip[];
  await Promise.all(
    samples.map(async (sample) => {
      const ref = doc(db, "users", user.uid, "trips", sample.id);
      const current = await getDoc(ref);
      if (current.exists()) {
        if (undoEdits && !sameContent(current.data().trip, sample.trip)) {
          await updateDoc(ref, { title: sample.trip.title, trip: sample.trip });
        }
        return;
      }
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

/** Compares two values, ignoring the order of their fields (Firestore sorts them). */
function sameContent(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (typeof a !== "object" || typeof b !== "object" || !a || !b) return false;
  const keys = Object.keys(a);
  return (
    keys.length === Object.keys(b).length &&
    keys.every((k) => sameContent((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k]))
  );
}

export class DemoError extends Error {}

/** Turns a demo sign-in problem into a sentence for the page. */
export function describeDemoError(err: unknown): string {
  if (err instanceof DemoError) return err.message;
  const code = (err as { code?: string })?.code ?? "";
  if (code === "auth/invalid-custom-token" || code === "auth/custom-token-mismatch") {
    return "The demo account isn't set up correctly yet.";
  }
  if (code === "auth/network-request-failed") return "You seem to be offline. Check your connection and try again.";
  if (code === "auth/too-many-requests") return "Too many sign-in attempts. Please wait a minute and try again.";
  return "Couldn't open the demo right now. Please try again.";
}
