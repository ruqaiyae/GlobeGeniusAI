"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { generateItinerary } from "@/app/actions/Itinerary";
import { requestFromParams } from "@/lib/trip-helpers";
import { saveLocalTrip } from "@/lib/trip-store";
import { buttonOutline, ErrorMessage, PageTitle } from "@/components/ui/ui";

// Messages that rotate while the AI works, so the wait feels shorter.
const STEPS = [
  "Finding the best neighbourhoods",
  "Picking memorable places",
  "Planning each day",
  "Estimating your budget",
  "Packing your bags",
];

export default function PlanTrip() {
  const router = useRouter();
  const params = useSearchParams();
  const request = requestFromParams(new URLSearchParams(params.toString()));
  const place = request.destinations.join(", ");

  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState(0);
  const started = useRef(false); // stops React's development mode from asking the AI twice

  const plan = useCallback(async () => {
    setError(null);
    const result = await generateItinerary(request);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    const id = saveLocalTrip({ trip: result.data, request, photos: {}, createdAt: Date.now() });
    // replace (not push) so the Back button skips this loading screen
    router.replace(`/trip/local/${id}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.toString()]);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void plan();
  }, [plan]);

  useEffect(() => {
    if (error) return;
    const timer = setInterval(() => setStep((s) => (s + 1) % STEPS.length), 2500);
    return () => clearInterval(timer);
  }, [error]);

  if (request.destinations.length === 0) {
    return (
      <ErrorMessage message="No destination was chosen. Search for a place to start planning.">
        <Link href="/" className={buttonOutline}>
          Back to search
        </Link>
      </ErrorMessage>
    );
  }

  if (error) {
    return (
      <ErrorMessage message={error} onRetry={() => void plan()}>
        <Link href="/" className={buttonOutline}>
          Change my search
        </Link>
      </ErrorMessage>
    );
  }

  return (
    <div className="mx-auto flex max-w-xl flex-col items-center text-center">
      <PageTitle>Planning your trip</PageTitle>
      <p className="mt-3 font-montserrat text-xl text-navy">{place}</p>

      {/* The plane gently bobs along its dashed path while we wait */}
      <div className="relative my-10 h-24 w-full max-w-sm" aria-hidden="true">
        <div className="absolute inset-x-0 top-1/2 border-t-4 border-dashed border-navy/40" />
        <Image
          src="/airplane.svg"
          alt=""
          width={64}
          height={64}
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rotate-90 motion-safe:animate-bounce"
        />
      </div>

      <p role="status" aria-live="polite" className="font-lato text-lg text-gray-700">
        {STEPS[step]}...
      </p>
      <p className="mt-2 text-sm text-gray-600">This usually takes 5 to 15 seconds.</p>
    </div>
  );
}
