// Finds the main photo of each place's Wikipedia article. Free, no API key.
// Only used on the server, by src/app/actions/photos.ts.
//
// Wikipedia limits how many requests an app makes per minute, so all places
// are looked up together: one request finds the articles, a second one gets
// the photos with their credits.
//
// The photos are stored on Wikimedia Commons under free licences that ask us
// to name the photographer and the licence. See PhotoCredit.
import type { Photo, Place } from "@/app/actions/photos";
import { CONTACT_EMAIL } from "./site";

const API = "https://en.wikipedia.org/w/api.php";
const MAX_PER_REQUEST = 50; // Wikipedia's own maximum
const MAX_KM = 50; // an article further away than this is about somewhere else

// Articles about regions often open with a flag or a map instead of a photo.
const NOT_A_PHOTO = /\b(maps?|flags?|coats? of arms|emblems?|logos?|seals?|diagrams?|charts?|satellite|aster)\b/i;

type Article = {
  title: string;
  pageimage?: string;
  coordinates?: { lat: number; lon: number }[];
};
type File = {
  title: string;
  imageinfo?: {
    thumburl?: string;
    descriptionurl?: string;
    mime?: string;
    extmetadata?: Record<string, { value: string } | undefined>;
  }[];
};

/** One photo per place, in the same order; null where there is none. Throws when Wikipedia fails. */
export async function findWikipediaPhotos(places: Place[]): Promise<(Photo | null)[]> {
  const articles = await lookUp<Article>(places.flatMap(titlesFor), {
    prop: "pageimages|coordinates",
    piprop: "name",
    pilicense: "free",
    pilimit: "max",
    colimit: "max",
  });
  const chosen = places.map((place) => {
    for (const title of titlesFor(place)) {
      const article = articles.get(title);
      if (article?.pageimage && isNearby(place, article) && !NOT_A_PHOTO.test(spaced(article.pageimage))) return article;
    }
    return null;
  });

  const files = await lookUp<File>(
    chosen.flatMap((article) => (article ? [fileTitle(article)] : [])),
    {
      prop: "imageinfo",
      iiprop: "url|mime|extmetadata",
      iiurlwidth: "960",
      iiextmetadatafilter: "Artist|LicenseShortName|LicenseUrl|Categories",
    },
  );
  return chosen.map((article) => {
    const file = article && files.get(fileTitle(article));
    return file ? toPhoto(article.title, file) : null;
  });
}

/** Article titles to try for a place, best first. */
function titlesFor({ name, country }: Place): string[] {
  // "|" separates titles in a request, and the others can't be in a title.
  const clean = name.replace(/[|#<>[\]{}]/g, " ").replace(/\s+/g, " ").trim();
  const short = clean.replace(/^the /i, "");
  const titles = [country ? `${clean}, ${country.replace(/[|#<>[\]{}]/g, " ")}` : "", clean, short];
  return [...new Set(titles.filter(Boolean))];
}

const spaced = (fileName: string) => fileName.replace(/[_.-]/g, " ");
const fileTitle = (article: Article) => `File:${(article.pageimage ?? "").replace(/_/g, " ")}`;

/** When we know where a place is, its article must be about the same spot. */
function isNearby({ lat, lng }: Place, article: Article) {
  if (typeof lat !== "number" || typeof lng !== "number") return true;
  const spot = article.coordinates?.[0];
  if (!spot) return false;
  const rad = Math.PI / 180;
  const a =
    Math.sin(((spot.lat - lat) * rad) / 2) ** 2 +
    Math.cos(lat * rad) * Math.cos(spot.lat * rad) * Math.sin(((spot.lon - lng) * rad) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(a)) <= MAX_KM;
}

function toPhoto(title: string, file: File): Photo | null {
  const info = file.imageinfo?.[0];
  const meta = info?.extmetadata;
  if (!info?.thumburl || !info.descriptionurl) return null;
  if (!["image/jpeg", "image/png", "image/webp"].includes(info.mime ?? "")) return null;
  if (NOT_A_PHOTO.test(meta?.Categories?.value ?? "")) return null;

  const licenseUrl = meta?.LicenseUrl?.value ?? "";
  return {
    url: info.thumburl,
    alt: title,
    photographer: plainText(meta?.Artist?.value).slice(0, 80) || "Unknown photographer",
    photographerUrl: info.descriptionurl,
    commons: {
      pageUrl: info.descriptionurl,
      license: plainText(meta?.LicenseShortName?.value).slice(0, 40) || "free licence",
      licenseUrl: /^https?:\/\/creativecommons\.org\//.test(licenseUrl) ? licenseUrl : "",
    },
  };
}

/** Looks up many titles at once. The result is keyed by the titles we asked for. */
async function lookUp<T extends { title: string }>(titles: string[], params: Record<string, string>) {
  const found = new Map<string, T>();
  const unique = [...new Set(titles)];
  for (let i = 0; i < unique.length; i += MAX_PER_REQUEST) {
    const group = unique.slice(i, i + MAX_PER_REQUEST);
    const result = await ask<T>({ ...params, titles: group.join("|"), redirects: "1" });
    // Wikipedia may tidy a title, then forward it: "eiffel tower" -> "Eiffel Tower".
    const tidied = new Map(result.normalized?.map((r) => [r.from, r.to]));
    const forwarded = new Map(result.redirects?.map((r) => [r.from, r.to]));
    const pages = new Map(result.pages?.map((p) => [p.title, p]));
    for (const title of group) {
      const tidy = tidied.get(title) ?? title;
      const page = pages.get(forwarded.get(tidy) ?? tidy);
      if (page) found.set(title, page);
    }
  }
  return found;
}

type Move = { from: string; to: string };
type Answer<T> = { pages?: T[]; normalized?: Move[]; redirects?: Move[] };

let pausedUntil = 0; // when Wikipedia asks us to slow down, we wait this long

async function ask<T>(params: Record<string, string>): Promise<Answer<T>> {
  if (Date.now() < pausedUntil) throw new Error("Waiting before asking Wikipedia again");
  const res = await fetch(API, {
    method: "POST", // 50 titles can be too long for a link
    // Wikipedia asks apps to say what they are and how to reach their owner.
    headers: { "User-Agent": `GlobeGenius/1.0 (${CONTACT_EMAIL})` },
    body: new URLSearchParams({ action: "query", format: "json", formatversion: "2", ...params }),
    cache: "no-store", // photos.ts does the caching
    signal: AbortSignal.timeout(8000),
  });
  if (res.status === 429 || res.status === 503) {
    pausedUntil = Date.now() + (Number(res.headers.get("retry-after")) || 5) * 1000;
  }
  if (!res.ok) throw new Error(`Wikipedia responded ${res.status}`);
  const body = (await res.json()) as { error?: { code: string }; query?: Answer<T> };
  if (body.error) throw new Error(`Wikipedia error: ${body.error.code}`);
  return body.query ?? {};
}

/** Wikipedia sends names as HTML. We only want the text. */
function plainText(html = "") {
  return html
    .replace(/<[^>]*>/g, "")
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}
