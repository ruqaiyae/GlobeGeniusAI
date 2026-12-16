"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { CheckIcon } from "@heroicons/react/24/solid";
import { useAuth } from "@/hooks/useAuth";
import { describeDbError, saveTrip } from "@/lib/trips-db";
import { buttonOutline, buttonPrimary } from "@/components/ui/ui";
import { useTrip } from "./TripContext";
import GuestGate from "./GuestGate";

// "Save for later": saves the trip to the signed-in user's Favorites.
// Signed-out visitors see the "Unlock complete access" panel. Guest (demo)
// accounts can save too; their trips stay with that guest account.
export default function SaveTripButton({ className = "" }: { className?: string }) {
  const { stored, isOwner, markSaved } = useTrip();
  const { user, loading } = useAuth();
  const gate = useRef<HTMLDialogElement>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Already in this person's own favorites (not just the trip owner's)
  if (user && stored.savedAs?.ownerId === user.uid) {
    return (
      <Link href="/favorites" className={`${buttonOutline} ${className}`}>
        <CheckIcon className="h-5 w-5" aria-hidden="true" />
        Saved to Favorites
      </Link>
    );
  }

  async function save() {
    if (loading) return;
    if (!user) {
      gate.current?.showModal();
      return;
    }
    setSaving(true);
    setError("");
    try {
      // Someone else's shared trip is saved as the viewer's own copy.
      const { trip, request, photos, createdAt } = stored;
      const tripId = await saveTrip(user.uid, { trip, request, photos, createdAt });
      markSaved({ ownerId: user.uid, tripId });
    } catch (err) {
      setError(describeDbError(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className={className}>
      <button type="button" onClick={save} disabled={saving} className={`${buttonPrimary} w-full`}>
        {saving ? "Saving..." : isOwner ? "Save for later" : "Save a copy"}
      </button>
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-700">
          {error}
        </p>
      )}
      <GuestGate ref={gate} />
    </div>
  );
}
