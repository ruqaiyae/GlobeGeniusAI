"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import DestinationInput from "../DestinationsInput";
import { Date } from "../Date";
import { MAX_TRIP_DAYS } from "@/lib/trip-types";
import { planUrl, todayIso } from "@/lib/trip-helpers";

const ERROR_ID = "search-error";
const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Checks the search before leaving the page, so mistakes show right here.
 * Dates are optional (the AI then plans a week), but if one is picked the
 * other is needed. The server checks all of this again.
 */
function checkSearch(destination: string, from: string, to: string, today: string) {
  if (!destination.trim()) return { field: "destination", message: "Please enter a city or country." } as const;
  if (!from && !to) return null;
  if (!from || !to) return { field: "dates", message: "Please choose both a From date and a To date, or leave both empty." } as const;
  if (from < today) return { field: "dates", message: "The From date can't be in the past." } as const;
  if (to < from) return { field: "dates", message: "The To date must be on or after the From date." } as const;
  const days = Math.round((globalThis.Date.parse(to) - globalThis.Date.parse(from)) / DAY_MS) + 1;
  if (days > MAX_TRIP_DAYS) {
    return { field: "dates", message: `Trips can be up to ${MAX_TRIP_DAYS} days long. Please pick a shorter range.` } as const;
  }
  return null;
}

export default function DestinationDates() {
  const router = useRouter();
  const [destination, setDestination] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [error, setError] = useState<{ field: "destination" | "dates"; message: string } | null>(null);

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const problem = checkSearch(destination, from, to, todayIso());
    setError(problem);
    if (problem) {
      // Move keyboard focus to the field that needs fixing.
      document.getElementById(problem.field === "destination" ? "destination" : "trip-from")?.focus();
      return;
    }
    router.push(
      planUrl({ destinations: [destination.trim()], startDate: from || undefined, endDate: to || undefined }),
    );
  }

  return (
    <div className="flex justify-center ">
      {/* search bar */}

      <form
        onSubmit={submit}
        noValidate
        role="search"
        aria-label="Plan a trip"
        className="mt-16 flex w-full flex-wrap items-end justify-center gap-4 font-montserrat md:w-auto md:gap-6"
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
        <div className="flex w-full gap-4 sm:w-auto md:gap-6">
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

        <div className="flex w-full justify-center md:w-auto md:pl-12">
          <button
            type="submit"
            className="py-2.5 rounded-2xl bg-[#010a46] px-12 font-montserrat text-2xl font-medium text-white shadow-md transition transform hover:-translate-y-1 hover:bg-[#000759] active:translate-y-0 hover:cursor-pointer"
          >
            Let’s go!
          </button>
        </div>

        <p id={ERROR_ID} role="alert" className="w-full text-center font-lato text-base text-red-700 empty:hidden">
          {error?.message ?? ""}
        </p>
      </form>
    </div>
  );
}
