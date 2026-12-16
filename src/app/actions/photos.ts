"use server";
// Server Action that finds photos, from two places that back each other up:
// - Cards about one place ("Aqaba") try Wikipedia first, because its photo is
//   of that exact place, then Unsplash.
// - Mood photos ("sunset dinner Paris") try Unsplash first, then Wikipedia.
// Runs on the server so the Unsplash key stays secret.
//
// Unsplash rules we follow (https://help.unsplash.com/en/articles/2511245):
// - Show the image straight from Unsplash's servers (the returned URL).
// - Credit the photographer and Unsplash, with links. See PhotoCredit.
//
// Free "demo" keys allow 50 requests an hour, so every result is cached
// for a week: the same search phrase never costs a second request. Wikipedia
// needs no key, see src/lib/wikipedia-photos.ts.

import { unstable_cache } from "next/cache";
import { findWikipediaPhotos } from "@/lib/wikipedia-photos";

export type Photo = {
  url: string; // ready-sized image URL
  alt: string;
  photographer: string;
  photographerUrl: string;
  unsplashUrl?: string; // the photo's page, for Unsplash photos
  commons?: { pageUrl: string; license: string; licenseUrl: string }; // for Wikipedia photos
};

/** A place Wikipedia may have an article about. */
export type Place = { name: string; country?: string; lat?: number | null; lng?: number | null };

export type PhotoRequest = {
  query: string; // what to search Unsplash for
  places?: Place[]; // what to look up on Wikipedia, best first
  /** true for a card about one place, where the photo has to be of that place */
  exactPlace?: boolean;
};

const MAX_QUERIES = 30; // a 14 day trip needs up to 25
const APP_NAME = "globegenius"; // used in the credit links, as Unsplash asks
const WEEK_IN_SECONDS = 60 * 60 * 24 * 7;

/** One photo per request, in the same order; null where none was found. */
export async function getPhotos(requests: PhotoRequest[]): Promise<(Photo | null)[]> {
  if (!Array.isArray(requests)) return [];
  const list = requests.slice(0, MAX_QUERIES).map(checkRequest);
  const photos: (Photo | null)[] = list.map(() => null);

  await fillFromWikipedia(list, photos, (r) => r.exactPlace);
  await Promise.all(
    list.map(async ({ query }, i) => {
      if (photos[i] || !query) return;
      try {
        photos[i] = await cachedSearch(query.toLowerCase(), "landscape");
      } catch (err) {
        // Not cached, so it is retried next time.
        console.error("[getPhotos] Unsplash:", query, err);
      }
    }),
  );
  await fillFromWikipedia(list, photos, (r) => !r.exactPlace);
  return photos;
}

type CheckedRequest = ReturnType<typeof checkRequest>;

/** Never trust input from the browser: keep only short, plain values. */
function checkRequest(r: PhotoRequest) {
  const text = (v: unknown) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, 80) : "");
  const coordinate = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null);
  return {
    query: text(r?.query),
    exactPlace: r?.exactPlace === true,
    places: (Array.isArray(r?.places) ? r.places : [])
      .slice(0, 6)
      .map((p) => ({ name: text(p?.name), country: text(p?.country), lat: coordinate(p?.lat), lng: coordinate(p?.lng) }))
      .filter((p) => p.name),
  };
}

/** Looks up every chosen request that has no photo yet, all in one go. */
async function fillFromWikipedia(
  list: CheckedRequest[],
  photos: (Photo | null)[],
  choose: (r: CheckedRequest) => boolean,
) {
  const places = list.flatMap((r, i) => (choose(r) && !photos[i] ? r.places.map((place) => ({ place, i })) : []));
  if (places.length === 0) return;
  try {
    const found = await cachedWikipedia(places.map((p) => p.place));
    places.forEach(({ i }, n) => (photos[i] ??= found[n]));
  } catch (err) {
    console.error("[getPhotos] Wikipedia:", err);
  }
}

const cachedWikipedia = unstable_cache(findWikipediaPhotos, ["wikipedia-photos"], {
  revalidate: WEEK_IN_SECONDS,
});

const cachedSearch = unstable_cache(searchUnsplash, ["unsplash-search"], {
  revalidate: WEEK_IN_SECONDS,
});

async function searchUnsplash(query: string, orientation: string): Promise<Photo | null> {
  const key = process.env.UNSPLASH_ACCESS_KEY;
  if (!key) throw new Error("UNSPLASH_ACCESS_KEY is not set");

  const url = new URL("https://api.unsplash.com/search/photos");
  url.searchParams.set("query", query);
  url.searchParams.set("per_page", "1");
  url.searchParams.set("orientation", orientation);
  url.searchParams.set("content_filter", "high");

  const res = await fetch(url, {
    headers: { Authorization: `Client-ID ${key}`, "Accept-Version": "v1" },
    cache: "no-store", // unstable_cache above does the caching
  });
  if (!res.ok) throw new Error(`Unsplash responded ${res.status}`);

  const body = (await res.json()) as { results?: UnsplashPhoto[] };
  const p = body.results?.[0];
  if (!p?.urls?.raw) return null;

  const utm = `utm_source=${APP_NAME}&utm_medium=referral`;
  return {
    // Ask Unsplash for a 1200px wide, compressed version of the photo.
    url: `${p.urls.raw}&w=1200&q=75&fm=jpg&fit=max`,
    alt: p.alt_description || query,
    photographer: p.user?.name || "Unknown photographer",
    photographerUrl: `${p.user?.links?.html ?? "https://unsplash.com"}?${utm}`,
    unsplashUrl: `${p.links?.html ?? "https://unsplash.com"}?${utm}`,
  };
}

type UnsplashPhoto = {
  alt_description: string | null;
  urls?: { raw?: string };
  links?: { html?: string };
  user?: { name?: string; links?: { html?: string } };
};
