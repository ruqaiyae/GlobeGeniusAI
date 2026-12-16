"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bars3Icon, XMarkIcon } from "@heroicons/react/24/outline";

// Figma: a charcoal side panel linking the trip's pages. It collapses to a
// menu button (☰) and opens with a close button (✕). Open by default on wide
// screens; on phones it slides over the page.
const LINKS = [
  { label: "Overview", path: "" },
  { label: "Detailed Itinerary", path: "/itinerary" },
  { label: "Interactive Map", path: "/map" },
  { label: "Explore More", path: "/explore" },
];

export default function TripSidebar({ basePath }: { basePath: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(window.matchMedia("(min-width: 1024px)").matches);
  }, []);

  // Close with the Escape key when it covers the page on small screens.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !window.matchMedia("(min-width: 1024px)").matches) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!open) {
    return (
      <div className="print:hidden absolute left-2 top-3 z-20 sm:left-4 lg:top-16">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-expanded={false}
          aria-controls="trip-sidebar"
          className="rounded-lg p-2 text-navy hover:bg-gray-200"
        >
          <Bars3Icon className="h-8 w-8" aria-hidden="true" />
          <span className="sr-only">Open trip menu</span>
        </button>
      </div>
    );
  }

  return (
    <>
      {/* Dimmed backdrop on small screens */}
      <div className="print:hidden fixed inset-0 z-30 bg-black/30 lg:hidden" aria-hidden="true" onClick={() => setOpen(false)} />
      <nav
        id="trip-sidebar"
        aria-label="Trip pages"
        className="print:hidden fixed inset-y-0 left-0 z-40 w-60 shrink-0 bg-charcoal px-6 pb-8 pt-4 lg:static lg:z-auto lg:mt-16"
      >
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-expanded={true}
            aria-controls="trip-sidebar"
            className="rounded p-1 text-white hover:bg-white/10"
          >
            <XMarkIcon className="h-7 w-7" aria-hidden="true" />
            <span className="sr-only">Close trip menu</span>
          </button>
        </div>
        <ul className="mt-4 space-y-8">
          {LINKS.map((link) => {
            const href = basePath + link.path;
            const current = pathname === href;
            return (
              <li key={link.label}>
                <Link
                  href={href}
                  aria-current={current ? "page" : undefined}
                  onClick={() => !window.matchMedia("(min-width: 1024px)").matches && setOpen(false)}
                  className={`block font-montserrat text-xl font-medium text-white hover:underline ${
                    current ? "underline underline-offset-4" : ""
                  }`}
                >
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
