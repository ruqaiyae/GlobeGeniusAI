"use client";

import { useRef } from "react";
import { ShareIcon } from "@heroicons/react/24/outline";
import { buttonOutline } from "@/components/ui/ui";
import ShareDialog, { type ShareDialogHandle } from "./ShareDialog";
import { useTrip } from "./TripContext";

/** Opens the share panel. Only shown to the trip's owner. */
export default function ShareTripButton({ className = "" }: { className?: string }) {
  const { stored, isOwner, markSaved } = useTrip();
  const share = useRef<ShareDialogHandle>(null);
  if (!isOwner) return null;

  return (
    <div className={className}>
      <button type="button" onClick={() => share.current?.open()} className={`${buttonOutline} w-full`}>
        <ShareIcon className="h-5 w-5" aria-hidden="true" />
        Share this trip
      </button>
      <ShareDialog ref={share} stored={stored} onSaved={markSaved} />
    </div>
  );
}
