"use server";
// Server Action that finds a photo on Unsplash for each search phrase
// the AI suggested (e.g. "Eiffel Tower Paris"). Runs on the server so the
// Unsplash key stays secret.
//
// Unsplash rules we follow (https://help.unsplash.com/en/articles/2511245):
// - Show the image straight from Unsplash's servers (the returned URL).
// - Credit the photographer and Unsplash, with links. See PhotoCredit.
//
// Free "demo" keys allow 50 requests an hour, so every result is cached
// for a week: the same search phrase never costs a second request.

import { unstable_cache } from "next/cache";

export type Photo = {
  url: string; // ready-sized image URL from Unsplash
  alt: string;
  photographer: string;
  photographerUrl: string;
  unsplashUrl: string; // the photo's page on Unsplash
};

export type PhotoRequest = {
  query: string;
  orientation?: "landscape" | "portrait" | "squarish";
};

const MAX_QUERIES = 20;
const APP_NAME = "globegenius"; // used in the credit links, as Unsplash asks
const WEEK_IN_SECONDS = 60 * 60 * 24 * 7;

/** One photo per request, in the same order; null where none was found. */
export async function getPhotos(requests: PhotoRequest[]): Promise<(Photo | null)[]> {
  if (!Array.isArray(requests)) return [];
  return Promise.all(
    requests.slice(0, MAX_QUERIES).map(async (r) => {
      const query = typeof r?.query === "string" ? r.query.replace(/\s+/g, " ").trim().slice(0, 80) : "";
      if (!query) return null;
      const orientation = ["landscape", "portrait", "squarish"].includes(r.orientation ?? "")
        ? r.orientation!
        : "landscape";
      try {
        return await cachedSearch(query.toLowerCase(), orientation);
      } catch (err) {
        // Not cached, so it is retried next time. The page shows a placeholder.
        console.error("[getPhotos]", query, err);
        return null;
      }
    }),
  );
}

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
