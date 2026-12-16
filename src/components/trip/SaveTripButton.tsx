"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { CheckIcon } from "@heroicons/react/24/solid";
import { useSaveTrip } from "@/hooks/useSaveTrip";
import { buttonOutline, buttonPrimary } from "@/components/ui/ui";
import { useTrip } from "./TripContext";
import GuestGate from "./GuestGate";

// "Save for later": saves the trip to the signed-in user's Favorites.
// Signed-out visitors see the "Unlock complete access" panel. Guest (demo)
// accounts can save too; their trips stay with that guest account.
export default function SaveTripButton({ className = "" }: { className?: string }) {
  const { isOwner } = useTrip();
  const { save, saved, saving, signedIn, authLoading } = useSaveTrip();
  const gate = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState("");

  if (saved) {
    return (
      <Link href="/favorites" className={`${buttonOutline} ${className}`}>
        <CheckIcon className="h-5 w-5" aria-hidden="true" />
        Saved to Favorites
      </Link>
    );
  }

  async function onSave() {
    if (authLoading) return;
    if (!signedIn) {
      gate.current?.showModal();
      return;
    }
    setError("");
    setError((await save()) ?? "");
  }

  return (
    <div className={className}>
      <button type="button" onClick={onSave} disabled={saving} className={`${buttonPrimary} w-full`}>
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
