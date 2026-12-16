"use server";

// Finds where a place is, so stops people add or rename get a pin on the map.
// Uses OpenStreetMap's free search (Nominatim): no key needed. Its rules ask
// for at most one search per second and for results to be cached, so the edit
// form looks places up one at a time and answers are kept for a week.
import type { ActionResult } from "@/lib/trip-types";

export type LatLng = { lat: number; lng: number };

/** Looks within roughly 50 km of `near`. data is null when nothing matches. */
export async function locatePlace(place: string, near: LatLng): Promise<ActionResult<LatLng | null>> {
  const name = typeof place === "string" ? place.trim().slice(0, 120) : "";
  if (!name || !Number.isFinite(near?.lat) || !Number.isFinite(near?.lng)) {
    return { ok: false, error: "That place can't be looked up." };
  }
  const tall = 0.5;
  const wide = tall / Math.max(Math.cos((near.lat * Math.PI) / 180), 0.2);
  const params = new URLSearchParams({
    q: name,
    format: "jsonv2",
    limit: "1",
    bounded: "1",
    viewbox: [near.lng - wide, near.lat + tall, near.lng + wide, near.lat - tall].join(","),
  });
  try {
    const res = await fetch(`https://nominatim.openstreetmap.org/search?${params}`, {
      headers: { "User-Agent": "travel-itinerary-app/1.0", "Accept-Language": "en" },
      signal: AbortSignal.timeout(8000),
      next: { revalidate: 60 * 60 * 24 * 7 },
    });
    if (!res.ok) throw new Error(`Place search answered ${res.status}`);
    const [hit] = (await res.json()) as { lat: string; lon: string }[];
    const found = hit && { lat: Number(hit.lat), lng: Number(hit.lon) };
    return { ok: true, data: found && Number.isFinite(found.lat) && Number.isFinite(found.lng) ? found : null };
  } catch (err) {
    console.error("[locate]", err);
    return { ok: false, error: "The map search isn't answering right now." };
  }
}
