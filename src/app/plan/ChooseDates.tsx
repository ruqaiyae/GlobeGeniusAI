"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Date as DateInputs } from "@/components/Date";
import { buttonAccent, buttonOutline, PageTitle } from "@/components/ui/ui";
import { useTripLength } from "@/hooks/useTripLength";
import { addDays, checkTripDates, countDays, dayCount, planUrl, todayIso } from "@/lib/trip-helpers";
import { MAX_TRIP_DAYS, type TripRequest } from "@/lib/trip-types";

const ERROR_ID = "dates-error";

// Shown before planning when a trip has no dates yet, for example after
// choosing a trending card. Dates are required; the length is only suggested.
export default function ChooseDates({ request, idealDays }: { request: TripRequest; idealDays?: number }) {
  const router = useRouter();
  const place = request.destinations.join(", ");
  const [from, setFrom] = useState(request.startDate ?? "");
  const [to, setTo] = useState(request.endDate ?? "");
  // Dates already in the link but not usable (e.g. in the past): say why.
  const [error, setError] = useState(
    request.startDate || request.endDate ? (checkTripDates(from, to, MAX_TRIP_DAYS) ?? "") : "",
  );
  // Explore already knows the ideal length, so only ask when it's missing.
  const { ideal: suggested, error: idealError } = useTripLength(idealDays ? "" : place);
  const ideal = idealDays ? { days: idealDays, reason: "" } : suggested;

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const problem = checkTripDates(from, to, MAX_TRIP_DAYS);
    setError(problem ?? "");
    if (problem) {
      document.getElementById(from ? "trip-to" : "trip-from")?.focus();
      return;
    }
    router.replace(planUrl({ ...request, startDate: from, endDate: to }));
  }

  const valid = checkTripDates(from, to, MAX_TRIP_DAYS) === null;

  return (
    <div className="mx-auto max-w-2xl">
      <PageTitle>When are you going?</PageTitle>
      <p className="mt-3 text-center font-montserrat text-xl text-navy">{place}</p>

      <div aria-live="polite" className="mt-8 rounded-2xl border border-line bg-sky p-5 text-center">
        {ideal ? (
          <>
            <p className="font-montserrat text-lg font-semibold text-navy">We recommend {dayCount(ideal.days)}</p>
            {ideal.reason && <p className="mt-1 font-lato text-muted">{ideal.reason}</p>}
            {from && (
              <button
                type="button"
                onClick={() => {
                  setTo(addDays(from, ideal.days - 1));
                  setError("");
                }}
                className={`${buttonOutline} mt-4`}
              >
                Make it {dayCount(ideal.days)}
              </button>
            )}
          </>
        ) : (
          <p className={`font-lato text-muted ${idealError ? "" : "motion-safe:animate-pulse"}`}>
            {idealError || "Working out the ideal trip length..."}
          </p>
        )}
      </div>

      <form
        onSubmit={submit}
        noValidate
        aria-label="Travel dates"
        className="mt-6 flex flex-col gap-4 rounded-[20px] border border-line bg-white p-5 shadow-[0_12px_32px_rgba(6,36,92,0.12)] sm:p-6"
      >
        <div className="flex flex-col gap-4 min-[360px]:flex-row">
          <DateInputs
            from={from}
            to={to}
            min={todayIso()}
            onFromChange={(v) => {
              setFrom(v);
              setError("");
            }}
            onToChange={(v) => {
              setTo(v);
              setError("");
            }}
            invalid={!!error}
            errorId={ERROR_ID}
          />
        </div>
        <p aria-live="polite" className="text-center font-lato text-muted empty:hidden">
          {valid ? `Your trip is ${dayCount(countDays(from, to))} long.` : ""}
        </p>
        <p id={ERROR_ID} role="alert" className="text-center font-lato text-red-700 empty:hidden">
          {error}
        </p>
        <button type="submit" className={buttonAccent}>
          Plan my trip
        </button>
      </form>

      <p className="mt-6 text-center">
        <Link href="/" className="font-montserrat font-medium text-navy underline underline-offset-4">
          Choose somewhere else
        </Link>
      </p>
    </div>
  );
}
