"use client";

import { forwardRef, useId, type MouseEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowDownTrayIcon, BookmarkIcon, LockClosedIcon, ShareIcon, XMarkIcon } from "@heroicons/react/24/outline";

// Figma ItineraryPage-5: the "Unlock complete access" panel shown to people
// who are signed out when they try to save, share or download.
// A native <dialog> gives us focus trapping and Escape-to-close for free.
const GuestGate = forwardRef<HTMLDialogElement>(function GuestGate(_props, ref) {
  const titleId = useId(); // a page can hold more than one of these
  const pathname = usePathname();
  const next = encodeURIComponent(pathname);

  // Clicking the dimmed area outside the panel closes it.
  function closeOnBackdrop(e: MouseEvent<HTMLDialogElement>) {
    if (e.target === e.currentTarget) e.currentTarget.close();
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClick={closeOnBackdrop}
      className="m-0 ml-auto h-full max-h-full w-full max-w-md bg-white p-0 shadow-2xl backdrop:bg-black/40 sm:rounded-l-2xl"
    >
      <div className="flex h-full flex-col px-8 py-6">
        <form method="dialog" className="flex justify-end">
          <button className="rounded p-1 text-navy hover:bg-sky">
            <XMarkIcon className="h-7 w-7" aria-hidden="true" />
            <span className="sr-only">Close</span>
          </button>
        </form>

        <h2 id={titleId} className="mt-6 flex items-start gap-3 font-montserrat text-3xl font-semibold text-navy">
          <LockClosedIcon className="mt-1 h-8 w-8 shrink-0" aria-hidden="true" />
          Unlock complete access
        </h2>
        <p className="mt-6 text-lg text-navy">Create a free account to keep your trips:</p>
        <ul className="mt-6 space-y-4 text-lg text-navy">
          <li className="flex gap-3">
            <BookmarkIcon className="h-6 w-6 shrink-0" aria-hidden="true" />
            Save and revisit your favorite trips anytime
          </li>
          <li className="flex gap-3">
            <ShareIcon className="h-6 w-6 shrink-0" aria-hidden="true" />
            Share a trip with friends by link
          </li>
          <li className="flex gap-3">
            <ArrowDownTrayIcon className="h-6 w-6 shrink-0" aria-hidden="true" />
            Download a PDF of your itinerary
          </li>
        </ul>

        <p className="mt-10 text-lg text-navy">
          <strong>Start planning smarter.</strong> Sign in or create a free account to unlock everything.
        </p>

        <div className="mt-8 flex flex-col gap-4">
          <Link
            href={`/sign-in?next=${next}`}
            className="rounded-xl border border-navy py-3 text-center font-montserrat text-lg font-semibold text-navy hover:bg-sky"
          >
            Sign In
          </Link>
          <Link
            href={`/sign-up?next=${next}`}
            className="rounded-xl border border-navy py-3 text-center font-montserrat text-lg font-semibold text-navy hover:bg-sky"
          >
            Create Free Account
          </Link>
        </div>
      </div>
    </dialog>
  );
});

export default GuestGate;
