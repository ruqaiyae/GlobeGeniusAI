"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { getExploreDestinations } from "@/app/actions/explore";
import { getPhotos } from "@/app/actions/photos";
import { Date as DateInputs } from "@/components/Date";
import ExploreCard from "@/components/explore/ExploreCard";
import InsightsDialog from "@/components/explore/InsightsDialog";
import { buttonOutline, buttonPrimary, ErrorMessage, PageTitle, Spinner } from "@/components/ui/ui";
import { loadExplore, placeName, saveExplore } from "@/lib/explore-store";
import { THEMES } from "@/lib/themes";
import { checkTripDates, planUrl, todayIso } from "@/lib/trip-helpers";
import type { PhotoMap } from "@/lib/trip-store";
import { MAX_DESTINATIONS, MAX_TRIP_DAYS, type ExploreDestination } from "@/lib/trip-types";

const MAX_SHOWN = 30; // stop offering "View More" after this many places
const FORM_ERROR_ID = "explore-error";

// Figma Explore and Beaches pages. Shows AI-picked destinations for a theme;
// tick the checkboxes to plan one trip through several of them, or click a
// card for its best time to visit, weather and budget.
export default function ExploreDestinations() {
  const router = useRouter();
  const tag = (useSearchParams().get("tag") ?? "").replace(/\s+/g, " ").trim().slice(0, 40);

  const [destinations, setDestinations] = useState<ExploreDestination[]>([]);
  const [photos, setPhotos] = useState<PhotoMap>({});
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [error, setError] = useState("");
  const [more, setMore] = useState<{ loading: boolean; message: string }>({ loading: false, message: "" });
  const [photosLoading, setPhotosLoading] = useState(false);

  const [selected, setSelected] = useState<string[]>([]);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [formError, setFormError] = useState("");

  const [open, setOpen] = useState<ExploreDestination | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const requestedTag = useRef<string | null>(null); // stops a double request in development

  /** Fetches photos for places that don't have one yet. */
  const loadPhotos = useCallback(async (list: ExploreDestination[], known: PhotoMap) => {
    const missing = [...new Set(list.map((d) => d.imageQuery))].filter((q) => !(q in known));
    if (missing.length === 0) return;
    setPhotosLoading(true);
    try {
      const results = await getPhotos(missing.map((query) => ({ query, orientation: "landscape" as const })));
      setPhotos((current) => {
        const next = { ...current };
        missing.forEach((q, i) => (next[q] = results[i] ?? null));
        return next;
      });
    } catch {
      // Grey placeholders stay; photos are a nice-to-have.
    } finally {
      setPhotosLoading(false);
    }
  }, []);

  const loadFirst = useCallback(async () => {
    setStatus("loading");
    setError("");
    const result = await getExploreDestinations({ tag });
    if (!result.ok) {
      setError(result.error);
      setStatus("error");
      return;
    }
    setDestinations(result.data);
    setStatus("ready");
    void loadPhotos(result.data, {});
  }, [tag, loadPhotos]);

  // A new tag: show what this tab remembers, or ask the AI.
  useEffect(() => {
    if (requestedTag.current === tag) return;
    requestedTag.current = tag;
    setSelected([]);
    setFormError("");
    setMore({ loading: false, message: "" });
    const cached = loadExplore(tag);
    if (cached && cached.destinations.length > 0) {
      setDestinations(cached.destinations);
      setPhotos(cached.photos);
      setStatus("ready");
      void loadPhotos(cached.destinations, cached.photos);
    } else {
      setDestinations([]);
      setPhotos({});
      void loadFirst();
    }
  }, [tag, loadFirst, loadPhotos]);

  // Remember the results in this tab.
  useEffect(() => {
    if (status === "ready" && destinations.length > 0) saveExplore(tag, { destinations, photos });
  }, [status, tag, destinations, photos]);

  async function viewMore() {
    setMore({ loading: true, message: "" });
    const result = await getExploreDestinations({ tag, exclude: destinations.map(placeName) });
    if (!result.ok) {
      setMore({ loading: false, message: result.error });
      return;
    }
    const known = new Set(destinations.map((d) => placeName(d).toLowerCase()));
    const fresh = result.data.filter((d) => !known.has(placeName(d).toLowerCase()));
    setDestinations((current) => [...current, ...fresh]);
    setMore({
      loading: false,
      message: fresh.length ? `${fresh.length} more destinations added.` : "No new places this time. Try another theme.",
    });
    void loadPhotos(fresh, photos);
  }

  function toggle(d: ExploreDestination) {
    const name = placeName(d);
    setFormError("");
    setSelected((s) => (s.includes(name) ? s.filter((x) => x !== name) : [...s, name]));
  }

  function openInsights(d: ExploreDestination) {
    setOpen(d);
    dialog.current?.showModal();
  }

  function planSelected(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const problem =
      selected.length === 0
        ? "Tick the box on one or more destinations to plan a trip."
        : checkTripDates(from, to, MAX_TRIP_DAYS);
    setFormError(problem ?? "");
    if (problem) return;
    router.push(planUrl({ destinations: selected, tag: tag || undefined, startDate: from || undefined, endDate: to || undefined }));
  }

  return (
    <main className="mx-auto max-w-6xl px-4 pb-20 pt-10 sm:px-8">
      <PageTitle>{tag || "Explore"}</PageTitle>
      <p className="mt-3 text-center font-lato text-lg text-gray-700">
        {tag ? `Places we think you'll love for ${tag.toLowerCase()}.` : "Popular places travellers love."} Tick the
        ones you want to visit, or click a card to learn more.
      </p>

      {/* Switch theme */}
      <nav aria-label="Themes" className="mt-6">
        <ul className="flex flex-wrap justify-center gap-2">
          {[{ label: "All", href: "/explore", current: !tag }, ...THEMES.map((t) => ({
            label: t,
            href: `/explore?tag=${encodeURIComponent(t)}`,
            current: t.toLowerCase() === tag.toLowerCase(),
          }))].map((item) => (
            <li key={item.label}>
              <Link
                href={item.href}
                aria-current={item.current ? "page" : undefined}
                className={`block rounded-full border px-4 py-1.5 font-montserrat text-sm font-medium transition ${
                  item.current ? "border-navy bg-navy text-white" : "border-gray-400 text-navy hover:bg-gray-200"
                }`}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* Dates and Let's go! (Figma) */}
      <form
        onSubmit={planSelected}
        noValidate
        aria-label="Plan a trip to the ticked destinations"
        className="mt-8 flex flex-wrap items-end justify-center gap-4 font-montserrat md:gap-6"
      >
        <div className="flex w-full gap-4 sm:w-auto md:gap-6">
          <DateInputs
            from={from}
            to={to}
            min={todayIso()}
            onFromChange={(v) => {
              setFrom(v);
              setFormError("");
            }}
            onToChange={(v) => {
              setTo(v);
              setFormError("");
            }}
            invalid={!!formError && selected.length > 0}
            errorId={FORM_ERROR_ID}
          />
        </div>
        <button type="submit" className={`${buttonPrimary} px-10 text-xl`}>
          Let’s go!
        </button>
        <p className="w-full text-center font-lato text-gray-700" aria-live="polite">
          {selected.length === 0
            ? `Tick up to ${MAX_DESTINATIONS} places for one trip.`
            : `${selected.length} of ${MAX_DESTINATIONS} picked: ${selected.join("; ")}`}
        </p>
        <p id={FORM_ERROR_ID} role="alert" className="w-full text-center font-lato text-red-700 empty:hidden">
          {formError}
        </p>
      </form>

      {/* Results */}
      <section aria-label="Destinations" aria-busy={status === "loading"} className="mt-10">
        {status === "loading" && (
          <>
            <Spinner label={tag ? `Finding places for ${tag}` : "Finding places"} />
            <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
              {Array.from({ length: 6 }, (_, i) => (
                <li key={i} className="aspect-[4/3] rounded-3xl bg-gray-200 motion-safe:animate-pulse" />
              ))}
            </ul>
          </>
        )}

        {status === "error" && (
          <ErrorMessage message={error} onRetry={() => void loadFirst()}>
            <Link href="/" className={buttonOutline}>
              Back to home
            </Link>
          </ErrorMessage>
        )}

        {status === "ready" && (
          <>
            <ul className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {destinations.map((d) => {
                const name = placeName(d);
                const isSelected = selected.includes(name);
                return (
                  <ExploreCard
                    key={name}
                    destination={d}
                    photo={photos[d.imageQuery]}
                    photoLoading={photosLoading && !(d.imageQuery in photos)}
                    selected={isSelected}
                    selectDisabled={!isSelected && selected.length >= MAX_DESTINATIONS}
                    onToggle={() => toggle(d)}
                    onOpen={() => openInsights(d)}
                  />
                );
              })}
            </ul>

            <div className="mt-12 flex flex-col items-center gap-3">
              {destinations.length < MAX_SHOWN && (
                <button type="button" onClick={viewMore} disabled={more.loading} className={`${buttonOutline} px-10`}>
                  {more.loading ? "Finding more places..." : "View More"}
                </button>
              )}
              <p aria-live="polite" className="font-lato text-gray-700">
                {more.message}
              </p>
            </div>
          </>
        )}
      </section>

      <InsightsDialog ref={dialog} destination={open} tag={tag || undefined} dates={{ from, to }} />
    </main>
  );
}
