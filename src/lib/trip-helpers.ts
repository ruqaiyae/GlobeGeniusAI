// Small helpers shared by several pages.
import type { PhotoRequest } from "@/app/actions/photos";
import type { Stop, Trip, TripRequest } from "./trip-types";

/**
 * Link to the planning page, e.g. /plan?d=Paris&from=2026-03-01&to=2026-03-04
 * Without dates the planning page asks for them first. `idealDays` is the
 * length it suggests, when we already know it.
 */
export function planUrl(request: TripRequest, idealDays?: number): string {
  const params = new URLSearchParams();
  request.destinations.forEach((d) => params.append("d", d));
  if (request.startDate) params.set("from", request.startDate);
  if (request.endDate) params.set("to", request.endDate);
  if (request.tag) params.set("tag", request.tag);
  if (idealDays) params.set("days", String(idealDays));
  return `/plan?${params.toString()}`;
}

/** Reads a TripRequest back out of the planning page's URL. */
export function requestFromParams(params: URLSearchParams): TripRequest {
  return {
    destinations: params.getAll("d").filter(Boolean),
    startDate: params.get("from") || undefined,
    endDate: params.get("to") || undefined,
    tag: params.get("tag") || undefined,
  };
}

/** True when a stop can be shown on the map. */
export function hasLocation(stop: Stop): stop is Stop & { lat: number; lng: number } {
  return stop.lat !== null && stop.lng !== null;
}

/** The trip's main photo, or the first day photo when there isn't one. Returns its search phrase. */
export function heroQuery(trip: Trip, photos: Record<string, unknown>): string {
  const queries = [trip.heroImageQuery, ...trip.days.map((d) => d.imageQuery)];
  return queries.find((q) => photos[q]) ?? trip.heroImageQuery;
}

/** Every photo a trip needs, without duplicates. */
export function photoRequestsFor(trip: Trip): PhotoRequest[] {
  const requests: PhotoRequest[] = [
    // Cards about one place come first, so they win when a phrase repeats.
    ...trip.nearby.map((n) => ({
      query: `${n.name} ${n.country}`,
      places: [{ name: n.name, country: n.country }],
      exactPlace: true,
    })),
    ...trip.highlights.map((h) => ({
      query: h.imageQuery,
      places: [{ name: h.name, lat: h.lat, lng: h.lng }],
      exactPlace: true,
    })),
    { query: trip.heroImageQuery, places: trip.destinations.map((name) => ({ name })) },
    ...trip.days.map((d) => ({
      query: d.imageQuery,
      places: d.stops.filter(hasLocation).map((s) => ({ name: s.place, lat: s.lat, lng: s.lng })),
    })),
  ];
  const seen = new Set<string>();
  return requests.filter((r) => r.query && !seen.has(r.query) && seen.add(r.query));
}

/** "2026-03-14" -> { weekday: "Saturday", label: "Mar 14, 2026" } */
export function formatDay(isoDate: string | null) {
  if (!isoDate) return null;
  const date = new Date(`${isoDate}T12:00:00Z`);
  return {
    weekday: date.toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" }),
    label: date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }),
  };
}

/** "Mar 14 to Mar 17, 2026" or null when the trip has no dates */
export function formatRange(start?: string | null, end?: string | null) {
  if (!start || !end) return null;
  if (start === end) return formatDay(start)?.label ?? null;
  const a = new Date(`${start}T12:00:00Z`);
  const b = new Date(`${end}T12:00:00Z`);
  const short = { month: "short", day: "numeric", timeZone: "UTC" } as const;
  const full = { ...short, year: "numeric" } as const;
  const sameYear = start.slice(0, 4) === end.slice(0, 4);
  return `${a.toLocaleDateString("en-US", sameYear ? short : full)} to ${b.toLocaleDateString("en-US", full)}`;
}

export function formatMoney(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 0 }).format(amount);
  } catch {
    return `${Math.round(amount)} ${currency}`;
  }
}

/** How many days a trip lasts, counting the first and last day. */
export function countDays(from: string, to: string) {
  return Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000) + 1;
}

/** 1 -> "1 day", 4 -> "4 days" */
export const dayCount = (n: number) => `${n} day${n === 1 ? "" : "s"}`;

/** "2026-03-14" plus 2 days -> "2026-03-16" */
export function addDays(isoDate: string, days: number) {
  return new Date(Date.parse(isoDate) + days * 86_400_000).toISOString().slice(0, 10);
}

/** Today's date as "YYYY-MM-DD" in the visitor's own time zone. */
export function todayIso() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

/**
 * Checks trip dates ("YYYY-MM-DD") before leaving a page, so
 * mistakes show next to the fields. Returns a message, or null if fine.
 * Both dates are required. The server checks again.
 */
export function checkTripDates(from: string, to: string, maxDays: number): string | null {
  if (!from && !to) return "Please choose your travel dates.";
  if (!from || !to) return "Please choose both a From date and a To date.";
  if (from < todayIso()) return "The From date can't be in the past.";
  if (to < from) return "The To date must be on or after the From date.";
  if (countDays(from, to) > maxDays) return `Trips can be up to ${maxDays} days long. Please pick a shorter range.`;
  return null;
}

/** Compares two values, ignoring the order of their fields (Firestore sorts them). */
export function sameContent(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (typeof a !== "object" || typeof b !== "object" || !a || !b) return false;
  const keys = Object.keys(a);
  return (
    keys.length === Object.keys(b).length &&
    keys.every((k) => sameContent((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k]))
  );
}
