"use client";

import { forwardRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { XMarkIcon } from "@heroicons/react/24/outline";
import PhotoCredit from "@/components/PhotoCredit";
import { buttonPrimary } from "@/components/ui/ui";
import { currencyName } from "@/lib/currencies";
import { placeName } from "@/lib/explore-store";
import { formatMoney, planUrl } from "@/lib/trip-helpers";
import type { PhotoMap } from "@/lib/trip-store";
import type { ExploreDestination } from "@/lib/trip-types";

const COLUMNS = ["", "", "md:grid-cols-2", "md:grid-cols-3", "md:grid-cols-2 lg:grid-cols-4"];

// The ticked Explore places side by side. Each one is planned as its own trip.
const CompareDialog = forwardRef<
  HTMLDialogElement,
  { destinations: ExploreDestination[]; photos: PhotoMap; tag?: string }
>(function CompareDialog({ destinations, photos, tag }, ref) {
  return (
    <dialog
      ref={ref}
      aria-labelledby="compare-title"
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      className="m-auto max-h-[92vh] w-[min(76rem,94vw)] overflow-y-auto rounded-2xl bg-white p-0 backdrop:bg-black/50"
    >
      <div className="p-4 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <h2 id="compare-title" className="font-montserrat text-2xl font-semibold text-navy sm:text-3xl">
            Compare destinations
          </h2>
          <form method="dialog">
            <button className="cursor-pointer rounded-full p-1.5 text-navy hover:bg-sky">
              <XMarkIcon className="h-6 w-6" aria-hidden="true" />
              <span className="sr-only">Close</span>
            </button>
          </form>
        </div>

        {/* Subgrid lines up the same row across every column */}
        <ul className={`mt-6 grid gap-x-5 gap-y-6 ${COLUMNS[destinations.length] ?? ""}`}>
          {destinations.map((d) => {
            const name = placeName(d);
            const photo = photos[d.imageQuery];
            const { currency, localCurrency, low, high } = d.budget;
            const rows = [
              { label: "Best time to visit", value: d.bestTime.range, note: d.bestTime.summary },
              { label: "Recommended length", value: `${d.idealDays} day${d.idealDays === 1 ? "" : "s"}` },
              {
                label: "Budget per person",
                value: `${formatMoney(low, currency)} to ${formatMoney(high, currency)}`,
                note: `About ${formatMoney(low / d.idealDays, currency)} to ${formatMoney(high / d.idealDays, currency)} a day, without international flights`,
              },
              { label: "Local currency", value: localCurrency ? `${currencyName(localCurrency)} (${localCurrency})` : "Not known" },
            ];
            return (
              <li
                key={name}
                className="row-span-6 grid grid-rows-subgrid gap-y-4 rounded-2xl border border-line p-4 font-lato"
              >
                <div>
                  {photo && (
                    <>
                      <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-sky">
                        <Image src={photo.url} alt="" fill unoptimized sizes="(max-width: 768px) 90vw, 280px" className="object-cover" />
                      </div>
                      <PhotoCredit photo={photo} className="mt-1" />
                    </>
                  )}
                  <h3 className="mt-3 font-montserrat text-xl font-semibold text-navy">{d.name}</h3>
                  <p className="text-muted">{d.country}</p>
                </div>
                {rows.map((row) => (
                  <div key={row.label} className="border-t border-line pt-3">
                    <p className="text-sm text-muted">{row.label}</p>
                    <p className="font-montserrat font-semibold text-navy">{row.value}</p>
                    {row.note && <p className="mt-1 text-muted">{row.note}</p>}
                  </div>
                ))}
                <Link
                  href={planUrl({ destinations: [name], tag }, d.idealDays)}
                  className={`${buttonPrimary} self-end text-center`}
                >
                  Plan {d.name}
                </Link>
              </li>
            );
          })}
        </ul>
        <p className="mt-6 text-center font-lato text-sm text-muted">
          Budgets and trip lengths are typical AI estimates, so check current prices before booking.
        </p>
      </div>
    </dialog>
  );
});

export default CompareDialog;
