"use client";

import { useEffect, useState } from "react";
import { getIdealTripLength, type TripLength } from "@/app/actions/tripLength";

type Answer = { ideal: TripLength | null; error: string };

const FAILED = "We can't suggest a trip length right now, but you can still choose your dates.";
const MIN_LETTERS = 2; // "UK" is the shortest place someone might type

// Places already asked about during this visit, so typing one again is instant.
const known = new Map<string, Answer>();

/**
 * The recommended number of days for a place. Pass an empty place to skip it.
 * `delay` waits for a pause in typing, so half-typed names aren't sent to the AI.
 */
export function useTripLength(place: string, delay = 0) {
  const name = place.replace(/\s+/g, " ").trim();
  const key = name.toLowerCase();
  const [latest, setLatest] = useState<{ key: string; answer: Answer } | null>(null);
  const wanted = name.length >= MIN_LETTERS;
  // Ignore an answer that belongs to an earlier place.
  const answer = wanted ? (known.get(key) ?? (latest?.key === key ? latest.answer : null)) : null;
  const needed = wanted && !answer;

  // Forget the last answer when the place changes, so retyping it after an error tries again.
  useEffect(() => () => setLatest(null), [key]);

  useEffect(() => {
    if (!needed) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      let result: Answer;
      try {
        const reply = await getIdealTripLength(name);
        result = reply.ok ? { ideal: reply.data, error: "" } : { ideal: null, error: reply.error };
      } catch {
        result = { ideal: null, error: FAILED };
      }
      if (result.ideal) known.set(key, result); // errors aren't kept, so they can be tried again
      if (!cancelled) setLatest({ key, answer: result });
    }, delay);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [needed, name, key, delay]);

  return { ideal: answer?.ideal ?? null, error: answer?.error ?? "", loading: needed };
}
