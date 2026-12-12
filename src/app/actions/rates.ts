"use server";
// Exchange rates for the currency converter ("Update Rates" button).
// Uses Frankfurter (https://frankfurter.dev): free, no API key, daily
// reference rates from the European Central Bank and others.

import { unstable_cache } from "next/cache";
import type { ActionResult } from "@/lib/trip-types";

const SIX_HOURS = 60 * 60 * 6;

export async function getExchangeRate(from: string, to: string): Promise<ActionResult<number>> {
  if (!/^[A-Z]{3}$/.test(from ?? "") || !/^[A-Z]{3}$/.test(to ?? "")) {
    return { ok: false, error: "Please choose two currencies." };
  }
  if (from === to) return { ok: true, data: 1 };
  try {
    const rate = await cachedRate(from, to);
    if (rate === null) return { ok: false, error: `Rates between ${from} and ${to} aren't available.` };
    return { ok: true, data: rate };
  } catch (err) {
    console.error("[getExchangeRate]", err);
    return { ok: false, error: "Couldn't get exchange rates right now. Please try again." };
  }
}

const cachedRate = unstable_cache(
  async (from: string, to: string): Promise<number | null> => {
    const url = `https://api.frankfurter.dev/v1/latest?base=${from}&symbols=${to}`;
    const res = await fetch(url, { cache: "no-store" });
    if (res.status === 404 || res.status === 422) return null; // unsupported currency
    if (!res.ok) throw new Error(`Frankfurter responded ${res.status}`);
    const body = (await res.json()) as { rates?: Record<string, number> };
    return body.rates?.[to] ?? null;
  },
  ["exchange-rate"],
  { revalidate: SIX_HOURS },
);
