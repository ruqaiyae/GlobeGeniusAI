"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ChevronDownIcon, ChevronUpIcon, PlusIcon, TrashIcon } from "@heroicons/react/24/outline";
import { locatePlace, type LatLng } from "@/app/actions/locate";
import { buttonOutline, buttonPrimary } from "@/components/ui/ui";
import { formatDay } from "@/lib/trip-helpers";
import type { Activity, Stop, Trip, TripDay } from "@/lib/trip-types";
import { useTrip } from "./TripContext";

// Figma ItineraryPage-3: the itinerary in an outlined box, with every part
// editable. Changes live in a draft, so Cancel simply throws the draft away.

// Each row gets an id so React keeps the right text in the right box when
// rows are added, removed or moved.
type DraftActivity = Activity & { id: string };
type DraftStop = Omit<Stop, "activities"> & { id: string; placeBefore: string; activities: DraftActivity[] };
type DraftDay = Omit<TripDay, "stops"> & { stops: DraftStop[] };
type Draft = { title: string; summary: string; days: DraftDay[] };

let lastId = 0;
const newId = () => `row-${++lastId}`;
const blankActivity = (): DraftActivity => ({ id: newId(), time: "", description: "" });
const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** "9:00" becomes "09:00", the only form a time box accepts. */
function toTimeValue(time: string) {
  const match = /^(\d{1,2}):(\d{2})$/.exec(time.trim());
  return match ? `${match[1].padStart(2, "0")}:${match[2]}` : "";
}

function draftFrom(trip: Trip): Draft {
  return {
    title: trip.title,
    summary: trip.summary,
    days: trip.days.map((day) => ({
      ...day,
      stops: day.stops.map((stop) => ({
        ...stop,
        id: newId(),
        placeBefore: stop.place,
        activities: stop.activities.map((a) => ({ ...a, id: newId(), time: toTimeValue(a.time) })),
      })),
    })),
  };
}

// scroll-mb keeps a box clear of the Save bar when you Tab to it
const field =
  "scroll-mb-32 w-full rounded-lg border border-gray-400 bg-white px-3 py-2 font-lato text-black focus:border-navy";
const iconButton =
  "scroll-mb-32 inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-navy hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-30";
const addButton =
  "scroll-mb-32 inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-2 font-montserrat text-sm font-medium text-navy underline-offset-4 hover:underline";

export default function EditItinerary({ onDone }: { onDone: (message: string) => void }) {
  const { stored, saveEdits } = useTrip();
  const { trip } = stored;
  const focusNext = useRef<string | null>(null);
  const [draft, setDraft] = useState<Draft>(() => draftFrom(trip));
  const [dirty, setDirty] = useState(false);
  const [progress, setProgress] = useState(""); // text while saving, "" otherwise
  const [error, setError] = useState("");

  // Start at the top of the form
  useEffect(() => document.getElementById("edit-title")?.focus(), []);

  // After adding or removing a row, move the keyboard to the sensible place.
  useEffect(() => {
    if (!focusNext.current) return;
    document.getElementById(focusNext.current)?.focus();
    focusNext.current = null;
  }, [draft]);

  // Warn before unsaved changes are lost by closing the tab or following a link.
  useEffect(() => {
    if (!dirty) return;
    const onClose = (e: BeforeUnloadEvent) => e.preventDefault();
    const onLink = (e: MouseEvent) => {
      const link = e.target instanceof Element ? e.target.closest("a[href]") : null;
      if (!link || link.getAttribute("target") === "_blank") return;
      if (window.confirm("Leave without saving your changes?")) return;
      e.preventDefault();
      e.stopPropagation();
    };
    window.addEventListener("beforeunload", onClose);
    window.addEventListener("click", onLink, true);
    return () => {
      window.removeEventListener("beforeunload", onClose);
      window.removeEventListener("click", onLink, true);
    };
  }, [dirty]);

  function change(next: (d: Draft) => Draft) {
    setDirty(true);
    setDraft(next);
  }
  function changeDay(dayNumber: number, next: (day: DraftDay) => DraftDay) {
    change((d) => ({ ...d, days: d.days.map((day) => (day.dayNumber === dayNumber ? next(day) : day)) }));
  }
  function changeStop(dayNumber: number, stopId: string, next: (stop: DraftStop) => DraftStop) {
    changeDay(dayNumber, (day) => ({ ...day, stops: day.stops.map((s) => (s.id === stopId ? next(s) : s)) }));
  }

  function addStop(dayNumber: number) {
    const id = newId();
    focusNext.current = `place-${id}`;
    changeDay(dayNumber, (day) => ({
      ...day,
      stops: [...day.stops, { id, place: "", placeBefore: "", lat: null, lng: null, activities: [blankActivity()] }],
    }));
  }
  function moveStop(dayNumber: number, from: number, to: number) {
    changeDay(dayNumber, (day) => {
      const stops = [...day.stops];
      const [moved] = stops.splice(from, 1);
      stops.splice(to, 0, moved);
      return { ...day, stops };
    });
  }

  function cancel() {
    if (dirty && !window.confirm("Discard your changes?")) return;
    onDone("");
  }

  /** The closest known spot to search around: this day's stops, then the rest of the trip. */
  function searchCentre(day: DraftDay): LatLng | null {
    const spots = [
      ...day.stops.filter((s) => s.place.trim() === s.placeBefore),
      ...trip.days.flatMap((d) => d.stops),
      ...trip.highlights,
    ];
    for (const { lat, lng } of spots) if (lat !== null && lng !== null) return { lat, lng };
    return null;
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    if (progress) return;
    setError("");
    setProgress("Saving...");

    // New and renamed stops need a place on the map. One search per second.
    const notFound: string[] = [];
    const days: TripDay[] = [];
    let searches = 0;
    for (const day of draft.days) {
      const stops: Stop[] = [];
      for (const { place: typed, placeBefore, lat, lng, activities } of day.stops) {
        const place = typed.trim();
        let spot: LatLng | null = lat !== null && lng !== null ? { lat, lng } : null;
        if (place !== placeBefore) {
          const near = searchCentre(day);
          if (near) {
            setProgress(`Finding ${place} on the map...`);
            if (searches++ > 0) await pause(1100);
            const result = await locatePlace(place, near).catch(() => null);
            spot = result?.ok ? result.data : null;
          } else {
            spot = null;
          }
          if (!spot) notFound.push(place);
        }
        stops.push({
          place,
          lat: spot?.lat ?? null,
          lng: spot?.lng ?? null,
          activities: activities
            .map((a) => ({ time: a.time, description: a.description.trim() }))
            .filter((a) => a.description),
        });
      }
      days.push({ ...day, title: day.title.trim(), summary: day.summary.trim(), stops });
    }

    setProgress("Saving...");
    const problem = await saveEdits({ ...trip, title: draft.title.trim(), summary: draft.summary.trim(), days });
    if (problem) {
      setError(problem);
      setProgress("");
      return;
    }
    onDone(
      notFound.length > 0
        ? `Your changes are saved. We couldn't find ${notFound.join(", ")} on the map, so there's no pin for that.`
        : "Your changes are saved.",
    );
  }

  return (
    <form
      onSubmit={save}
      aria-label="Edit this trip"
      className="mt-10 rounded-2xl border-2 border-navy bg-white p-4 sm:p-8"
    >
      {/* disabled locks every box while saving */}
      <fieldset disabled={progress !== ""} className="min-w-0">
        <legend className="sr-only">Trip details</legend>
        <label htmlFor="edit-title" className="font-montserrat font-medium text-navy">
          Trip title
        </label>
        <input
          id="edit-title"
          required
          pattern=".*\S.*"
          maxLength={120}
          value={draft.title}
          onChange={(e) => change((d) => ({ ...d, title: e.target.value }))}
          className={`${field} mt-1 text-lg font-bold`}
        />
        <label htmlFor="edit-summary" className="mt-4 block font-montserrat font-medium text-navy">
          Summary
        </label>
        <textarea
          id="edit-summary"
          rows={3}
          maxLength={800}
          value={draft.summary}
          onChange={(e) => change((d) => ({ ...d, summary: e.target.value }))}
          className={`${field} mt-1`}
        />

        {draft.days.map((day) => {
          const n = day.dayNumber;
          const date = formatDay(day.date);
          return (
            <section key={n} aria-labelledby={`edit-day-${n}`} className="mt-8 border-t border-gray-300 pt-6">
              <h3 id={`edit-day-${n}`} className="font-lato text-xl uppercase text-black">
                Day {n}
                {date && (
                  <span className="ml-3 text-base normal-case text-gray-700">
                    {date.weekday}, {date.label}
                  </span>
                )}
              </h3>
              <div className="mt-3 grid gap-3 md:grid-cols-2">
                <label className="font-montserrat text-sm font-medium text-navy">
                  Day title
                  <input
                    maxLength={120}
                    value={day.title}
                    onChange={(e) => changeDay(n, (d) => ({ ...d, title: e.target.value }))}
                    className={`${field} mt-1 text-base font-normal`}
                  />
                </label>
                <label className="font-montserrat text-sm font-medium text-navy">
                  Short description (shown on the Overview)
                  <textarea
                    rows={2}
                    maxLength={400}
                    value={day.summary}
                    onChange={(e) => changeDay(n, (d) => ({ ...d, summary: e.target.value }))}
                    className={`${field} mt-1 text-base font-normal`}
                  />
                </label>
              </div>

              <ol className="mt-4 space-y-4">
                {day.stops.map((stop, i) => {
                  const name = stop.place.trim() || `stop ${i + 1}`;
                  return (
                    <li key={stop.id} className="rounded-xl bg-pearl p-3 ring-1 ring-black/10 sm:p-4">
                      <div className="flex flex-wrap items-end gap-1">
                        <label className="w-full font-montserrat sm:w-auto sm:flex-1 text-sm font-medium text-navy">
                          Place
                          <input
                            id={`place-${stop.id}`}
                            required
                            pattern=".*\S.*"
                            maxLength={120}
                            value={stop.place}
                            onChange={(e) => changeStop(n, stop.id, (s) => ({ ...s, place: e.target.value }))}
                            className={`${field} mt-1 text-base font-bold`}
                          />
                        </label>
                        <div className="ml-auto flex gap-1">
                          <button
                            type="button"
                            aria-label={`Move ${name} earlier`}
                            disabled={i === 0}
                            onClick={() => moveStop(n, i, i - 1)}
                            className={iconButton}
                          >
                            <ChevronUpIcon className="h-5 w-5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            aria-label={`Move ${name} later`}
                            disabled={i === day.stops.length - 1}
                            onClick={() => moveStop(n, i, i + 1)}
                            className={iconButton}
                          >
                            <ChevronDownIcon className="h-5 w-5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            aria-label={`Remove ${name}`}
                            onClick={() => {
                              focusNext.current = `add-stop-${n}`;
                              changeDay(n, (d) => ({ ...d, stops: d.stops.filter((s) => s.id !== stop.id) }));
                            }}
                            className={`${iconButton} text-red-700`}
                          >
                            <TrashIcon className="h-5 w-5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      <ul className="mt-3 space-y-3">
                        {stop.activities.map((a, j) => (
                          <li key={a.id} className="flex flex-wrap items-start gap-2 sm:flex-nowrap">
                            <input
                              id={`time-${a.id}`}
                              type="time"
                              required
                              aria-label={`Time of activity ${j + 1} at ${name}`}
                              value={a.time}
                              onChange={(e) =>
                                changeStop(n, stop.id, (s) => ({
                                  ...s,
                                  activities: s.activities.map((x) =>
                                    x.id === a.id ? { ...x, time: e.target.value } : x,
                                  ),
                                }))
                              }
                              className={`${field} sm:w-36 sm:shrink-0`}
                            />
                            <textarea
                              rows={2}
                              required
                              maxLength={400}
                              aria-label={`Activity ${j + 1} at ${name}`}
                              placeholder="What are you doing here?"
                              value={a.description}
                              onChange={(e) =>
                                changeStop(n, stop.id, (s) => ({
                                  ...s,
                                  activities: s.activities.map((x) =>
                                    x.id === a.id ? { ...x, description: e.target.value } : x,
                                  ),
                                }))
                              }
                              className={`${field} min-w-0 flex-1 placeholder:text-gray-600`}
                            />
                            <button
                              type="button"
                              aria-label={`Remove activity ${j + 1} at ${name}`}
                              onClick={() => {
                                focusNext.current = `add-activity-${stop.id}`;
                                changeStop(n, stop.id, (s) => ({
                                  ...s,
                                  activities: s.activities.filter((x) => x.id !== a.id),
                                }));
                              }}
                              className={`${iconButton} text-red-700`}
                            >
                              <TrashIcon className="h-5 w-5" aria-hidden="true" />
                            </button>
                          </li>
                        ))}
                      </ul>
                      <button
                        id={`add-activity-${stop.id}`}
                        type="button"
                        aria-label={`Add an activity at ${name}`}
                        onClick={() => {
                          const fresh = blankActivity();
                          focusNext.current = `time-${fresh.id}`;
                          changeStop(n, stop.id, (s) => ({ ...s, activities: [...s.activities, fresh] }));
                        }}
                        className={`${addButton} mt-1`}
                      >
                        <PlusIcon className="h-4 w-4" aria-hidden="true" />
                        Add an activity
                      </button>
                    </li>
                  );
                })}
              </ol>
              <button id={`add-stop-${n}`} type="button" onClick={() => addStop(n)} className={`${addButton} mt-2`}>
                <PlusIcon className="h-4 w-4" aria-hidden="true" />
                Add a stop to Day {n}
              </button>
            </section>
          );
        })}
      </fieldset>

      {/* Stays in view while scrolling, so Save is always within reach */}
      <div className="sticky bottom-0 -mx-4 -mb-4 mt-8 flex flex-wrap items-center justify-end gap-3 rounded-b-2xl border-t border-gray-300 bg-white px-4 py-3 sm:-mx-8 sm:-mb-8 sm:px-8">
        <p role="status" className="mr-auto font-lato text-gray-700 empty:hidden">
          {progress}
        </p>
        <p role="alert" className="mr-auto font-lato text-red-700 empty:hidden">
          {error}
        </p>
        <button type="button" onClick={cancel} disabled={progress !== ""} className={buttonOutline}>
          Cancel
        </button>
        <button type="submit" disabled={progress !== ""} className={buttonPrimary}>
          Save
        </button>
      </div>
    </form>
  );
}
