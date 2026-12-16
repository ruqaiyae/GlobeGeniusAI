"use client";

import { forwardRef, useEffect, useId, useImperativeHandle, useRef, useState, type MouseEvent } from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import { useAuth } from "@/hooks/useAuth";
import { describeDbError, getTrip, saveTrip, setTripShared } from "@/lib/trips-db";
import { buttonOutline, buttonPrimary, Spinner } from "@/components/ui/ui";
import type { StoredTrip } from "@/lib/trip-store";
import GuestGate from "./GuestGate";

// The "Share this trip" panel: a link that opens this one trip and nothing else.
// Every saved trip has a "shared" switch in Firestore. The security rules let
// other people open a trip by its link only while that switch is on, and
// never let them list the owner's other trips.
type Status = "loading" | "unsaved" | "private" | "shared";

// Buttons open it through a ref: share.current?.open()
export type ShareDialogHandle = { open: () => void };

type Props = {
  stored: StoredTrip;
  onSaved?: (savedAs: { ownerId: string; tripId: string }) => void; // an unsaved trip was saved first
  onSharedChange?: (shared: boolean) => void;
};

// Only render this for the trip's owner: nobody else can change sharing.
const ShareDialog = forwardRef<ShareDialogHandle, Props>(function ShareDialog(
  { stored, onSaved, onSharedChange },
  ref,
) {
  const id = useId(); // the page can hold two of these, so ids must differ
  const { user, loading: authLoading } = useAuth();
  const dialog = useRef<HTMLDialogElement>(null);
  const gate = useRef<HTMLDialogElement>(null);
  const linkBox = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<Status>("loading");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [canUseShareSheet, setCanUseShareSheet] = useState(false);

  // Phones and some computers have their own share menu (Messages, Mail, ...)
  useEffect(() => setCanUseShareSheet(typeof navigator.share === "function"), []);

  // This person's saved copy, if there is one.
  const saved = stored.savedAs && stored.savedAs.ownerId === user?.uid ? stored.savedAs : null;
  const link = saved && typeof window !== "undefined"
    ? `${window.location.origin}/trip/${saved.ownerId}/${saved.tripId}`
    : "";

  async function open() {
    if (authLoading) return;
    if (!user) {
      gate.current?.showModal();
      return;
    }
    setError("");
    setNotice("");
    setStatus(saved ? "loading" : "unsaved");
    dialog.current?.showModal();
    if (!saved) return;
    try {
      // Ask Firestore for the switch's real position; it may have changed elsewhere.
      const latest = await getTrip(saved.ownerId, saved.tripId);
      setStatus(!latest ? "unsaved" : latest.shared ? "shared" : "private");
    } catch (err) {
      setError(describeDbError(err));
      setStatus("private");
    }
  }

  useImperativeHandle(ref, () => ({ open: () => void open() }));

  async function turnOn() {
    if (!user) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      let target = saved;
      if (status === "unsaved" || !target) {
        const { trip, request, photos, createdAt } = stored;
        const tripId = await saveTrip(user.uid, { trip, request, photos, createdAt });
        target = { ownerId: user.uid, tripId };
        onSaved?.(target);
        setStatus("private"); // saved, even if the next step fails
      }
      await setTripShared(target.ownerId, target.tripId, true);
      setStatus("shared");
      onSharedChange?.(true);
      setNotice("Your link is ready.");
    } catch (err) {
      console.error("[share]", err);
      setError("Couldn't create the link. Please check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  async function turnOff() {
    if (!saved) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await setTripShared(saved.ownerId, saved.tripId, false);
      setStatus("private");
      onSharedChange?.(false);
      setNotice("Sharing is off. The link no longer opens this trip.");
    } catch (err) {
      console.error("[share]", err);
      setError("Couldn't turn sharing off, so the link still works. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function copy() {
    setError("");
    try {
      await navigator.clipboard.writeText(link);
      setNotice("Link copied.");
    } catch {
      // Some browsers block copying: select the link so it can be copied by hand.
      linkBox.current?.select();
      setNotice("Press Ctrl+C (or Cmd+C on a Mac) to copy the selected link.");
    }
  }

  async function shareSheet() {
    try {
      await navigator.share({ title: stored.trip.title, url: link });
    } catch {
      // The person closed the share menu; nothing to do.
    }
  }

  function closeOnBackdrop(e: MouseEvent<HTMLDialogElement>) {
    if (e.target === e.currentTarget) e.currentTarget.close();
  }

  return (
    <>
      <dialog
        ref={dialog}
        aria-labelledby={`${id}-title`}
        onClick={closeOnBackdrop}
        className="m-auto w-[min(32rem,92vw)] rounded-2xl bg-white p-0 shadow-2xl backdrop:bg-black/50"
      >
        <div className="p-6 font-lato text-gray-800 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <h2 id={`${id}-title`} className="font-montserrat text-2xl font-semibold text-navy">
              Share this trip
            </h2>
            <form method="dialog">
              <button className="cursor-pointer rounded p-1 text-navy hover:bg-gray-100">
                <XMarkIcon className="h-6 w-6" aria-hidden="true" />
                <span className="sr-only">Close</span>
              </button>
            </form>
          </div>

          {status === "loading" && <Spinner label="Checking this trip" />}

          {(status === "unsaved" || status === "private") && (
            <>
              <p className="mt-4">
                {status === "unsaved"
                  ? "We'll save this trip to your Favorites, then create a link to it."
                  : "Only you can see this trip right now."}{" "}
                Anyone with the link can view this one trip. They can&apos;t change it or see your other trips.
              </p>
              <button type="button" onClick={turnOn} disabled={busy} className={`${buttonPrimary} mt-6 w-full`}>
                {busy ? "Creating link..." : status === "unsaved" ? "Save and create link" : "Create link"}
              </button>
            </>
          )}

          {status === "shared" && (
            <>
              <p className="mt-4">
                Anyone with this link can view this one trip. They can&apos;t change it or see your other trips.
              </p>
              <label htmlFor={`${id}-link`} className="mt-5 block font-montserrat font-medium">
                Link to this trip
              </label>
              <div className="mt-1 flex flex-col gap-3 sm:flex-row">
                <input
                  id={`${id}-link`}
                  ref={linkBox}
                  readOnly
                  value={link}
                  onFocus={(e) => e.currentTarget.select()}
                  className="min-w-0 flex-1 rounded-xl border border-gray-400 bg-gray-50 px-3 py-2"
                />
                <button type="button" onClick={copy} className={buttonPrimary}>
                  Copy link
                </button>
              </div>
              {canUseShareSheet && (
                <button type="button" onClick={shareSheet} className={`${buttonOutline} mt-4 w-full`}>
                  Send with another app
                </button>
              )}
              <button
                type="button"
                onClick={turnOff}
                disabled={busy}
                className="mt-5 cursor-pointer font-montserrat font-medium text-red-700 underline disabled:opacity-60"
              >
                {busy ? "Turning off..." : "Stop sharing"}
              </button>
            </>
          )}

          <p role="status" className="mt-4 text-green-800 empty:hidden">
            {notice}
          </p>
          <p role="alert" className="mt-4 text-red-700 empty:hidden">
            {error}
          </p>
        </div>
      </dialog>
      <GuestGate ref={gate} />
    </>
  );
});

export default ShareDialog;
