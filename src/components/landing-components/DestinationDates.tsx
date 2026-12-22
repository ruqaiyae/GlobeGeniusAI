"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import DestinationInput from "../DestinationsInput";
import { Date } from "../Date";
import { buttonAccent } from "@/components/ui/ui";
import { MAX_TRIP_DAYS } from "@/lib/trip-types";
import { useTripLength } from "@/hooks/useTripLength";
import { addDays, checkTripDates, countDays, dayCount, planUrl, todayIso } from "@/lib/trip-helpers";

const ERROR_ID = "search-error";
const TYPING_PAUSE = 900; // milliseconds

/**
 * Checks the search before leaving the page, so mistakes show right here.
 * The dates are required. The server checks again.
 */
function checkSearch(destination: string, from: string, to: string) {
  if (!destination.trim()) return { field: "destination", message: "Please enter a city or country." } as const;
  const dateProblem = checkTripDates(from, to, MAX_TRIP_DAYS);
  return dateProblem ? ({ field: "dates", message: dateProblem } as const) : null;
}

export default function DestinationDates() {
  const router = useRouter();
  const [destination, setDestination] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [error, setError] = useState<{ field: "destination" | "dates"; message: string } | null>(null);
  const { ideal, error: idealError, loading } = useTripLength(destination, TYPING_PAUSE);
  const isIdealLength = !!ideal && !!from && !!to && countDays(from, to) === ideal.days;

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const problem = checkSearch(destination, from, to);
    setError(problem);
    if (problem) {
      // Move keyboard focus to the field that needs fixing.
      document.getElementById(problem.field === "destination" ? "destination" : "trip-from")?.focus();
      return;
    }
    router.push(
      planUrl({ destinations: [destination.trim()], startDate: from, endDate: to }),
    );
  }

  return (
    <div>
      {/* search bar */}

      <form
        onSubmit={submit}
        noValidate
        role="search"
        aria-label="Plan a trip"
        className="mt-6 flex w-full flex-col gap-4 rounded-[20px] border border-line bg-white p-5 font-montserrat shadow-[0_12px_32px_rgba(6,36,92,0.12)] lg:mt-0 lg:flex-row lg:flex-wrap lg:items-end lg:px-6"
      >
        {/* destination input*/}
        <DestinationInput
          value={destination}
          onChange={(v) => {
            setDestination(v);
            if (error?.field === "destination") setError(null);
          }}
          invalid={error?.field === "destination"}
          errorId={ERROR_ID}
        />

        {/* date input*/}
        <div className="flex min-w-0 flex-col gap-4 min-[360px]:flex-row lg:flex-1">
          <Date
            from={from}
            to={to}
            min={todayIso()}
            onFromChange={(v) => {
              setFrom(v);
              if (error?.field === "dates") setError(null);
            }}
            onToChange={(v) => {
              setTo(v);
              if (error?.field === "dates") setError(null);
            }}
            invalid={error?.field === "dates"}
            errorId={ERROR_ID}
          />
        </div>

        {/* submit button */}

        <button type="submit" className={buttonAccent}>
          Let’s go!
        </button>

        <p id={ERROR_ID} role="alert" className="w-full text-center font-lato text-base text-red-700 empty:hidden">
          {error?.message ?? ""}
        </p>
        {/* Recommended trip length. Only a suggestion: the dates stay up to the visitor. */}
        <div
          aria-live="polite"
          className="flex w-full flex-col items-center justify-center gap-3 rounded-xl bg-sky px-4 py-3 text-center font-lato text-base text-muted empty:hidden sm:flex-row sm:text-left"
        >
          {loading && <p className="motion-safe:animate-pulse">Working out the ideal trip length...</p>}
          {idealError && <p>{idealError}</p>}
          {ideal && (
            <>
              <p>
                <strong className="font-montserrat font-semibold text-navy">
                  We recommend {dayCount(ideal.days)} for {destination.trim()}.
                </strong>{" "}
                {ideal.reason}
              </p>
              {from && !isIdealLength && (
                <button
                  type="button"
                  onClick={() => {
                    setTo(addDays(from, ideal.days - 1));
                    if (error?.field === "dates") setError(null);
                  }}
                  className="shrink-0 cursor-pointer rounded-full border border-navy bg-white px-4 py-1.5 font-montserrat text-sm font-medium text-navy hover:bg-sky"
                >
                  Make it {dayCount(ideal.days)}
                </button>
              )}
            </>
          )}
        </div>
        {error?.field === "dates" && !from && !to && !ideal && !loading && (
          <p className="w-full text-center font-lato text-base text-muted">
            Not sure how long to go for?{" "}
            <Link
              href={planUrl({ destinations: [destination.trim()] })}
              className="font-semibold text-navy underline underline-offset-4"
            >
              See the ideal length for {destination.trim()}
            </Link>
          </p>
        )}
      </form>
    </div>
  );
}
