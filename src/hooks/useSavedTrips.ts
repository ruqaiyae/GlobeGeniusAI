"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { isDemoUser, restoreDemoTrips } from "@/lib/demo";
import { describeDbError, listTrips, type SavedTrip } from "@/lib/trips-db";

/** The signed-in person's saved trips. Used by Favorites and Your Itineraries. */
export function useSavedTrips() {
  const { user, loading: authLoading } = useAuth();
  const [trips, setTrips] = useState<SavedTrip[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [error, setError] = useState("");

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

  return { user, authLoading, isDemo: isDemoUser(user), trips, setTrips, status, error, reload: () => void load() };
}
