// The "shape" of a trip: every field the AI returns and the pages display.
// Used in three places:
//   1. The JSON schema sent to Gemini, so it can only answer in this shape.
//   2. The checks below, which reject anything that does not match.
//   3. The TypeScript types the pages use.

export type Tag = { icon: string; label: string };

export type Activity = { time: string; description: string };

export type Stop = {
  place: string;
  // null when someone added the stop by hand and the map search couldn't find it
  lat: number | null;
  lng: number | null;
  activities: Activity[];
};

export type TripDay = {
  dayNumber: number;
  date: string | null; // "2026-03-14", or null when the user picked no dates
  title: string; // e.g. "Love at First Sight"
  summary: string; // one sentence, used in "Daily Highlights"
  imageQuery: string; // what to search Unsplash for
  stops: Stop[];
};

export type Highlight = {
  name: string;
  description: string;
  imageQuery: string;
  lat: number;
  lng: number;
};

export type NearbyDestination = { name: string; country: string; reason: string };

export type MonthlyWeather = { month: string; avgHighC: number };

export type TripInsights = {
  bestTime: { range: string; summary: string };
  weather: MonthlyWeather[]; // 12 months, Jan to Dec
  budget: { currency: string; localCurrency: string; low: number; high: number; summary: string };
};

export type Trip = TripInsights & {
  title: string; // e.g. "Paris - 3 Day Romantic Escape"
  summary: string;
  destinations: string[];
  tags: Tag[];
  heroImageQuery: string;
  days: TripDay[];
  highlights: Highlight[];
  nearby: NearbyDestination[];
};

// What the user asks for.
export type TripRequest = {
  destinations: string[]; // one or more places, e.g. ["Paris"]
  startDate?: string; // "YYYY-MM-DD"
  endDate?: string; // "YYYY-MM-DD"
  tag?: string; // e.g. "Romantic", from the tag pills
  currency?: string; // ISO code like "USD"
};

// A destination card on the Explore and tag pages.
export type ExploreDestination = TripInsights & {
  name: string; // "Florence"
  country: string; // "Italy"
  summary: string;
  imageQuery: string;
  idealDays: number; // recommended trip length, also what the budget covers
};

// Every server action returns one of these, so pages can show
// a friendly error instead of crashing.
export type ActionResult<T> = { ok: true; data: T } | { ok: false; error: string };

/* ----------------------------- Limits ----------------------------- */

export const MAX_TRIP_DAYS = 14;
export const MAX_DESTINATIONS = 5;
export const MAX_COMPARE = 4; // places side by side on Explore
export const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

/* ------------------------- JSON schemas ------------------------- */
// Standard JSON Schema. Gemini uses it to shape its answer.

const str = { type: "string" };
const num = { type: "number" };
const tagSchema = {
  type: "object",
  properties: { icon: { type: "string", description: "One emoji" }, label: str },
  required: ["icon", "label"],
};
const insightsProperties = {
  bestTime: {
    type: "object",
    properties: {
      range: { type: "string", description: 'e.g. "March to May"' },
      summary: str,
    },
    required: ["range", "summary"],
  },
  weather: {
    type: "array",
    description: "Typical average daily high in Celsius for each month, January to December",
    items: {
      type: "object",
      properties: { month: { type: "string", enum: MONTHS }, avgHighC: num },
      required: ["month", "avgHighC"],
    },
  },
  budget: {
    type: "object",
    properties: {
      currency: { type: "string", description: "ISO 4217 code" },
      localCurrency: { type: "string", description: "ISO 4217 code of the money used at the destination, e.g. JPY for Tokyo" },
      low: { type: "number", description: "Low estimate for the whole trip, per person" },
      high: { type: "number", description: "High estimate for the whole trip, per person" },
      summary: str,
    },
    required: ["currency", "localCurrency", "low", "high", "summary"],
  },
};

const daySchema = {
  type: "object",
  properties: {
    dayNumber: { type: "integer" },
    date: { type: ["string", "null"] },
    title: str,
    summary: str,
    imageQuery: str,
    stops: {
      type: "array",
      items: {
        type: "object",
        properties: {
          place: str,
          lat: num,
          lng: num,
          activities: {
            type: "array",
            items: {
              type: "object",
              properties: {
                time: { type: "string", description: '24 hour "HH:MM"' },
                description: str,
              },
              required: ["time", "description"],
            },
          },
        },
        required: ["place", "lat", "lng", "activities"],
      },
    },
  },
  required: ["dayNumber", "date", "title", "summary", "imageQuery", "stops"],
};

export const tripJsonSchema = {
  type: "object",
  properties: {
    title: str,
    summary: str,
    destinations: { type: "array", items: str },
    tags: { type: "array", items: tagSchema },
    heroImageQuery: str,
    ...insightsProperties,
    days: {
      type: "array",
      items: daySchema,
    },
    highlights: {
      type: "array",
      items: {
        type: "object",
        properties: { name: str, description: str, imageQuery: str, lat: num, lng: num },
        required: ["name", "description", "imageQuery", "lat", "lng"],
      },
    },
    nearby: {
      type: "array",
      items: {
        type: "object",
        properties: { name: str, country: str, reason: str },
        required: ["name", "country", "reason"],
      },
    },
  },
  required: [
    "title", "summary", "destinations", "tags", "heroImageQuery",
    "bestTime", "weather", "budget", "days", "highlights", "nearby",
  ],
};

// What the AI may change when someone asks it to edit a trip.
export const tripEditJsonSchema = {
  type: "object",
  properties: {
    reply: { type: "string", description: "1 to 3 friendly sentences to the traveller" },
    title: { type: "string", description: "Only when the trip title has to change" },
    summary: { type: "string", description: "Only when the trip summary has to change" },
    days: { type: "array", description: "Only the days that change, each one complete", items: daySchema },
  },
  required: ["reply", "days"],
};

export const exploreJsonSchema = {
  type: "object",
  properties: {
    destinations: {
      type: "array",
      items: {
        type: "object",
        properties: { name: str, country: str, summary: str, imageQuery: str, idealDays: { type: "integer", description: "Ideal number of days for a first visit" }, ...insightsProperties },
        required: ["name", "country", "summary", "imageQuery", "idealDays", "bestTime", "weather", "budget"],
      },
    },
  },
  required: ["destinations"],
};

/* ---------------------------- Checks ---------------------------- */
// The AI usually follows the schema, but we never trust it blindly.
// These functions copy only the fields we expect, trim long text,
// and throw if something essential is missing.

class InvalidShape extends Error {}

function text(v: unknown, field: string, max = 600): string {
  if (typeof v !== "string" || !v.trim()) throw new InvalidShape(`Missing ${field}`);
  return cleanText(v).slice(0, max);
}

function number(v: unknown, field: string): number {
  if (typeof v !== "number" || !Number.isFinite(v)) throw new InvalidShape(`Bad ${field}`);
  return v;
}

function list(v: unknown, field: string, max: number): unknown[] {
  if (!Array.isArray(v)) throw new InvalidShape(`Missing ${field}`);
  return v.slice(0, max);
}

function obj(v: unknown, field: string): Record<string, unknown> {
  if (!v || typeof v !== "object") throw new InvalidShape(`Missing ${field}`);
  return v as Record<string, unknown>;
}

// App rule: no em dashes anywhere in the app's text, including AI text.
export function cleanText(s: string): string {
  return s.replace(/\s*—\s*/g, ", ").trim();
}

/** A trip length we can plan: a whole number from 1 to the longest trip. */
export function parseIdealDays(v: unknown): number {
  return Math.max(1, Math.min(MAX_TRIP_DAYS, Math.round(number(v, "trip length"))));
}

function lat(v: unknown) {
  const n = number(v, "latitude");
  return Math.max(-90, Math.min(90, n));
}
function lng(v: unknown) {
  const n = number(v, "longitude");
  return Math.max(-180, Math.min(180, n));
}

function parseInsights(o: Record<string, unknown>): TripInsights {
  const best = obj(o.bestTime, "bestTime");
  const budget = obj(o.budget, "budget");
  const weather = list(o.weather, "weather", 12).map((w) => {
    const m = obj(w, "weather month");
    return { month: text(m.month, "month", 3), avgHighC: Math.round(number(m.avgHighC, "temperature")) };
  });
  const low = Math.max(0, Math.round(number(budget.low, "budget low")));
  const high = Math.max(low, Math.round(number(budget.high, "budget high")));
  return {
    bestTime: { range: text(best.range, "best time", 60), summary: text(best.summary, "best time summary", 300) },
    weather,
    budget: {
      currency: text(budget.currency, "currency", 3).toUpperCase(),
      // Optional: older saved trips don't have it.
      localCurrency:
        typeof budget.localCurrency === "string" && /^[A-Za-z]{3}$/.test(budget.localCurrency)
          ? budget.localCurrency.toUpperCase()
          : "",
      low,
      high,
      summary: text(budget.summary, "budget summary", 300),
    },
  };
}

function parseDay(raw: unknown, maxStops: number, maxActivities: number): TripDay {
  const day = obj(raw, "day");
  return {
    dayNumber: number(day.dayNumber, "day number"),
    date: typeof day.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(day.date) ? day.date : null,
    title: text(day.title, "day title", 120),
    summary: text(day.summary, "day summary", 400),
    imageQuery: text(day.imageQuery, "image query", 80),
    stops: list(day.stops, "stops", maxStops).map((s) => {
      const stop = obj(s, "stop");
      return {
        place: text(stop.place, "place", 120),
        lat: lat(stop.lat),
        lng: lng(stop.lng),
        activities: list(stop.activities, "activities", maxActivities).map((a) => {
          const act = obj(a, "activity");
          return { time: text(act.time, "time", 5), description: text(act.description, "activity", 400) };
        }),
      };
    }),
  };
}

/** Checks the AI's answer to an edit request. */
export function parseTripEdit(raw: unknown) {
  const o = obj(raw, "edit");
  const optional = (v: unknown, max: number) => (typeof v === "string" && v.trim() ? cleanText(v).slice(0, max) : null);
  return {
    reply: text(o.reply, "reply", 800),
    title: optional(o.title, 120),
    summary: optional(o.summary, 800),
    // Days edited by hand can be fuller than the ones the AI plans.
    days: list(o.days, "days", MAX_TRIP_DAYS).map((d) => parseDay(d, 15, 12)),
  };
}

export function parseTrip(raw: unknown): Trip {
  const o = obj(raw, "trip");
  const days = list(o.days, "days", MAX_TRIP_DAYS).map((d, i) => ({
    ...parseDay(d, 6, 8),
    dayNumber: i + 1,
  }));
  if (days.length === 0) throw new InvalidShape("No days in itinerary");

  return {
    title: text(o.title, "title", 120),
    summary: text(o.summary, "summary", 800),
    destinations: list(o.destinations, "destinations", MAX_DESTINATIONS).map((d) => text(d, "destination", 80)),
    tags: list(o.tags, "tags", 4).map((t) => {
      const tag = obj(t, "tag");
      return { icon: text(tag.icon, "tag icon", 8), label: text(tag.label, "tag label", 30) };
    }),
    heroImageQuery: text(o.heroImageQuery, "hero image query", 80),
    ...parseInsights(o),
    days,
    highlights: list(o.highlights, "highlights", 6).map((h) => {
      const hl = obj(h, "highlight");
      return {
        name: text(hl.name, "highlight name", 80),
        description: text(hl.description, "highlight description", 300),
        imageQuery: text(hl.imageQuery, "image query", 80),
        lat: lat(hl.lat),
        lng: lng(hl.lng),
      };
    }),
    nearby: list(o.nearby, "nearby", 4).map((n) => {
      const nb = obj(n, "nearby destination");
      return {
        name: text(nb.name, "name", 80),
        country: text(nb.country, "country", 60),
        reason: text(nb.reason, "reason", 200),
      };
    }),
  };
}

export function parseExplore(raw: unknown): ExploreDestination[] {
  const o = obj(raw, "explore result");
  return list(o.destinations, "destinations", 12).map((d) => {
    const dest = obj(d, "destination");
    return {
      name: text(dest.name, "name", 80),
      country: text(dest.country, "country", 60),
      summary: text(dest.summary, "summary", 300),
      imageQuery: text(dest.imageQuery, "image query", 80),
      idealDays: parseIdealDays(dest.idealDays),
      ...parseInsights(dest),
    };
  });
}

export { InvalidShape };
