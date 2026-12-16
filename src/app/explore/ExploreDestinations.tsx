"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { getExploreDestinations } from "@/app/actions/explore";
import { getPhotos } from "@/app/actions/photos";
import CompareDialog from "@/components/explore/CompareDialog";
import ExploreCard from "@/components/explore/ExploreCard";
import InsightsDialog from "@/components/explore/InsightsDialog";
import { buttonAccent, buttonOutline, ErrorMessage, PageTitle, Spinner } from "@/components/ui/ui";
import { loadExplore, placeName, saveExplore } from "@/lib/explore-store";
import { useWorkingPhotos } from "@/hooks/useWorkingPhotos";
import { THEMES } from "@/lib/themes";
import type { PhotoMap } from "@/lib/trip-store";
import { MAX_COMPARE, type ExploreDestination } from "@/lib/trip-types";

const MAX_SHOWN = 30; // stop offering "View More" after this many places

// Figma Explore and Beaches pages. Shows AI-picked destinations for a theme;
// tick the checkboxes to compare a few of them side by side, or click a card
// for its best time to visit and budget. Each place is planned as its own trip.
export default function ExploreDestinations() {
  const tag = (useSearchParams().get("tag") ?? "").replace(/\s+/g, " ").trim().slice(0, 40);

  const [destinations, setDestinations] = useState<ExploreDestination[]>([]);
  const [photos, setPhotos] = useState<PhotoMap>({});
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [error, setError] = useState("");
  const [more, setMore] = useState<{ loading: boolean; message: string }>({ loading: false, message: "" });
  const [photosLoading, setPhotosLoading] = useState(false);

  const [selected, setSelected] = useState<string[]>([]);
  const { hasPhoto, markBroken } = useWorkingPhotos(photos, photosLoading);

  const [open, setOpen] = useState<ExploreDestination | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const compareDialog = useRef<HTMLDialogElement>(null);
  const requestedTag = useRef<string | null>(null); // stops a double request in development

  /** Fetches photos for places that don't have one yet. */
  const loadPhotos = useCallback(async (list: ExploreDestination[], known: PhotoMap) => {
    const missing = list.filter((d) => !known[d.imageQuery]);
    if (missing.length === 0) return;
    setPhotosLoading(true);
    try {
      const results = await getPhotos(
        missing.map((d) => ({
          query: d.imageQuery,
          places: [{ name: d.name, country: d.country }],
          exactPlace: true,
        })),
      );
      setPhotos((current) => {
        const next = { ...current };
        missing.forEach((d, i) => (next[d.imageQuery] = results[i] ?? null));
        return next;
      });
    } catch {
      // Those places stay hidden; the page offers to try again.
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
    void loadPhotos([...destinations, ...fresh], photos);
  }

  function toggle(d: ExploreDestination) {
    const name = placeName(d);
    setSelected((s) => (s.includes(name) ? s.filter((x) => x !== name) : [...s, name]));
  }

  function openInsights(d: ExploreDestination) {
    setOpen(d);
    dialog.current?.showModal();
  }

  // Ticked places whose photo turned out not to load are no longer on screen.
  const shown = destinations.filter((d) => hasPhoto(d.imageQuery));
  const picked = shown.filter((d) => selected.includes(placeName(d)));

  return (
    <main className="mx-auto max-w-6xl px-4 pb-20 pt-10 sm:px-8">
      <PageTitle>{tag || "Explore"}</PageTitle>
      <p className="mt-3 text-center font-lato text-lg text-muted">
        {tag ? `Places we think you'll love for ${tag.toLowerCase()}.` : "Popular places travellers love."} Tick a
        few to compare them, or click a card to learn more.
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
                  item.current ? "border-navy bg-ocean text-white" : "border-field text-navy hover:bg-sky"
                }`}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* Results */}
      <section aria-label="Destinations" aria-busy={status === "loading"} className="mt-10">
        {status === "loading" && (
          <>
            <Spinner label={tag ? `Finding places for ${tag}` : "Finding places"} />
            <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
              {Array.from({ length: 6 }, (_, i) => (
                <li key={i} className="aspect-[4/3] rounded-3xl bg-sky motion-safe:animate-pulse" />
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

        {status === "ready" && shown.length === 0 && (
          <ErrorMessage
            message="The photos for these places aren't loading right now. Please try again in a little while."
            onRetry={() => void loadPhotos(destinations, {})}
          />
        )}

        {status === "ready" && shown.length > 0 && (
          <>
            <ul className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {shown.map((d) => {
                const name = placeName(d);
                const isSelected = selected.includes(name);
                return (
                  <ExploreCard
                    key={name}
                    destination={d}
                    photo={photos[d.imageQuery]}
                    photoLoading={photosLoading && !photos[d.imageQuery]}
                    onPhotoError={markBroken}
                    selected={isSelected}
                    selectDisabled={!isSelected && picked.length >= MAX_COMPARE}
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
              <p aria-live="polite" className="font-lato text-muted">
                {more.message}
              </p>
            </div>
          </>
        )}
      </section>

      {/* Compare bar: stays in view while you scroll through the places */}
      {picked.length > 0 && (
        <section
          aria-label="Places to compare"
          className="sticky bottom-4 z-10 mx-auto mt-8 flex max-w-3xl flex-wrap items-center justify-center gap-x-5 gap-y-3 rounded-3xl border border-line bg-white p-4 shadow-[0_12px_32px_rgba(6,36,92,0.18)] sm:justify-between sm:px-6"
        >
          <p aria-live="polite" className="min-w-0 flex-1 basis-60 text-center font-lato text-navy sm:text-left">
            <span className="font-semibold">
              {picked.length} of {MAX_COMPARE} picked:
            </span>{" "}
            {picked.map((d) => d.name).join(", ")}
            {picked.length === 1 && ". Pick at least one more to compare."}
          </p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setSelected([])}
              className="cursor-pointer font-montserrat font-medium text-navy underline underline-offset-4"
            >
              Clear
            </button>
            <button
              type="button"
              disabled={picked.length < 2}
              onClick={() => compareDialog.current?.showModal()}
              className={buttonAccent}
            >
              Compare
            </button>
          </div>
        </section>
      )}

      <CompareDialog ref={compareDialog} destinations={picked} photos={photos} tag={tag || undefined} />
      <InsightsDialog ref={dialog} destination={open} tag={tag || undefined} />
    </main>
  );
}
