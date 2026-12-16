// Remembers Explore results in this browser tab (sessionStorage), so going
// back to a tag page shows the same places instantly without asking the AI
// again. Closing the tab clears it.
import type { ExploreDestination } from "./trip-types";
import type { PhotoMap } from "./trip-store";

export type ExploreCache = { destinations: ExploreDestination[]; photos: PhotoMap };

const key = (tag: string) => `gg-explore-2-${tag.toLowerCase() || "all"}`;

export function loadExplore(tag: string): ExploreCache | null {
  try {
    const raw = sessionStorage.getItem(key(tag));
    return raw ? (JSON.parse(raw) as ExploreCache) : null;
  } catch {
    return null;
  }
}

export function saveExplore(tag: string, data: ExploreCache) {
  try {
    sessionStorage.setItem(key(tag), JSON.stringify(data));
  } catch {
    // Storage full or blocked: the page still works, it just asks again next time.
  }
}

/** The text used to plan a trip there and to avoid repeats, e.g. "Florence, Italy" */
export const placeName = (d: Pick<ExploreDestination, "name" | "country">) => `${d.name}, ${d.country}`;
