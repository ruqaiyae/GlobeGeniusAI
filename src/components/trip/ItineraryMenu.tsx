"use client";

import { useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  ArrowDownTrayIcon,
  EllipsisVerticalIcon,
  HeartIcon,
  PencilSquareIcon,
  ShareIcon,
  SparklesIcon,
} from "@heroicons/react/24/outline";
import { HeartIcon as HeartSolidIcon } from "@heroicons/react/24/solid";
import { useDismiss } from "@/hooks/useDismiss";
import { useSaveTrip } from "@/hooks/useSaveTrip";
import { printTrip } from "@/lib/print-trip";
import GuestGate from "./GuestGate";
import ShareDialog, { type ShareDialogHandle } from "./ShareDialog";
import { useTrip } from "./TripContext";

// Figma ItineraryPage-6: the "..." menu beside the trip title.
export default function ItineraryMenu({
  onEdit,
  onAskAi,
  onMessage,
}: {
  onEdit: () => void;
  onAskAi: () => void;
  onMessage: (text: string, isError?: boolean) => void;
}) {
  const { stored, isOwner, markSaved } = useTrip();
  const { save, saved, saving, signedIn, authLoading } = useSaveTrip();
  const [open, setOpen] = useState(false);
  const [preparing, setPreparing] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const gate = useRef<HTMLDialogElement>(null);
  const share = useRef<ShareDialogHandle>(null);

  useDismiss(open, () => setOpen(false), box, button);

  function choose(action: () => void) {
    setOpen(false);
    button.current?.focus(); // so the keyboard comes back here after a panel closes
    action();
  }

  /** Runs the action for signed-in people; others see the sign-in panel. */
  function signedInOnly(action: () => void) {
    if (authLoading) return;
    if (signedIn) action();
    else gate.current?.showModal();
  }

  async function onSave() {
    onMessage("Saving...");
    const problem = await save();
    if (problem) onMessage(problem, true);
    else onMessage("Saved to your Favorites.");
  }

  async function onDownload() {
    setPreparing(true);
    onMessage("Preparing your PDF. In the window that opens, choose \"Save as PDF\".");
    try {
      await printTrip(stored.trip.title);
      onMessage("");
    } catch (err) {
      console.error("[pdf]", err);
      onMessage("Couldn't open the print window. Please try your browser's own Print option.", true);
    } finally {
      setPreparing(false);
    }
  }

  return (
    <div ref={box} className="relative shrink-0 print:hidden">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls="itinerary-menu"
        onClick={() => setOpen((o) => !o)}
        className="inline-flex h-12 w-12 cursor-pointer items-center justify-center rounded-xl text-navy hover:bg-gray-200"
      >
        <EllipsisVerticalIcon className="h-8 w-8" aria-hidden="true" />
        <span className="sr-only">Trip options</span>
      </button>
      <ul
        id="itinerary-menu"
        hidden={!open}
        className="absolute right-0 top-full z-20 mt-1 w-64 rounded-2xl bg-white p-2 shadow-xl ring-1 ring-black/10"
      >
        {saved ? (
          <li>
            <Link href="/favorites" className={item}>
              <HeartSolidIcon className="h-6 w-6 text-coral-text" aria-hidden="true" />
              Saved to Favorites
            </Link>
          </li>
        ) : (
          <Item
            icon={<HeartIcon className="h-6 w-6" aria-hidden="true" />}
            disabled={saving}
            onClick={() => choose(() => signedInOnly(() => void onSave()))}
          >
            {isOwner ? "Save to Favorites" : "Save a copy"}
          </Item>
        )}
        {isOwner && (
          <>
            <Item icon={<PencilSquareIcon className="h-6 w-6" aria-hidden="true" />} onClick={() => choose(onEdit)}>
              Edit this trip
            </Item>
            <Item icon={<SparklesIcon className="h-6 w-6" aria-hidden="true" />} onClick={() => choose(onAskAi)}>
              Smart Edit
            </Item>
            <Item
              icon={<ShareIcon className="h-6 w-6" aria-hidden="true" />}
              onClick={() => choose(() => share.current?.open())}
            >
              Share with others
            </Item>
          </>
        )}
        <Item
          icon={<ArrowDownTrayIcon className="h-6 w-6" aria-hidden="true" />}
          disabled={preparing}
          onClick={() => choose(() => signedInOnly(() => void onDownload()))}
        >
          Download as PDF
        </Item>
      </ul>
      {isOwner && <ShareDialog ref={share} stored={stored} onSaved={markSaved} />}
      <GuestGate ref={gate} />
    </div>
  );
}

const item =
  "flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left font-montserrat font-medium text-navy hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-60";

function Item(props: { icon: ReactNode; children: ReactNode; onClick: () => void; disabled?: boolean }) {
  return (
    <li>
      <button type="button" onClick={props.onClick} disabled={props.disabled} className={item}>
        {props.icon}
        {props.children}
      </button>
    </li>
  );
}
