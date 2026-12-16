"use client";

import { useState } from "react";
import { useTrip } from "@/components/trip/TripContext";
import { useAuth } from "@/hooks/useAuth";
import { describeDbError, saveTrip } from "@/lib/trips-db";

/** Saves the open trip to the signed-in person's Favorites. */
export function useSaveTrip() {
  const { stored, markSaved } = useTrip();
  const { user, loading } = useAuth();
  const [saving, setSaving] = useState(false);

  // In this person's own favorites (not just the trip owner's)
  const saved = !!user && stored.savedAs?.ownerId === user.uid;

  /** Returns a message if it failed, or null once saved. Needs a signed-in user. */
  async function save(): Promise<string | null> {
    if (!user || saved || saving) return null;
    setSaving(true);
    try {
      // Someone else's shared trip is saved as the viewer's own copy.
      const { trip, request, photos, createdAt } = stored;
      const tripId = await saveTrip(user.uid, { trip, request, photos, createdAt });
      markSaved({ ownerId: user.uid, tripId });
      return null;
    } catch (err) {
      return describeDbError(err);
    } finally {
      setSaving(false);
    }
  }

  return { save, saved, saving, signedIn: !!user, authLoading: loading };
}
