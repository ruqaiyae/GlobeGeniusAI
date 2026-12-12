"use client";

import Insights from "@/components/Insights";
import { getExchangeRate } from "@/app/actions/rates";
import type { TripInsights } from "@/lib/trip-types";
import { formatMoney } from "@/lib/trip-helpers";

// Currencies the free exchange-rate service supports.
export const RATE_CURRENCIES = [
  "AUD", "BRL", "CAD", "CHF", "CNY", "CZK", "DKK", "EUR", "GBP", "HKD",
  "HUF", "IDR", "ILS", "INR", "ISK", "JPY", "KRW", "MXN", "MYR", "NOK",
  "NZD", "PHP", "PLN", "RON", "SEK", "SGD", "THB", "TRY", "USD", "ZAR",
];

// The Figma insights card (best time, weather, budget and currency) filled
// with the AI's estimates and live exchange rates.
export default function TripInsightsPanel({
  insights,
  place,
  currency,
  budgetNote = "for the whole trip",
  className = "mt-6",
}: {
  insights: TripInsights;
  place: string;
  currency?: string;
  budgetNote?: string;
  className?: string;
}) {
  const { bestTime, weather, budget } = insights;
  const base = RATE_CURRENCIES.includes(budget.currency) ? budget.currency : currency || "USD";
  const local = budget.localCurrency && budget.localCurrency !== base && RATE_CURRENCIES.includes(budget.localCurrency)
    ? budget.localCurrency
    : base === "EUR" ? "USD" : "EUR";

  return (
    <Insights
      className={className}
      title={place}
      bestTime={bestTime}
      weather={{
        label: "Typical highs (°C)",
        unit: "°C",
        series: weather.map((w) => ({ month: w.month, value: w.avgHighC })),
      }}
      budget={{
        summary: `Estimated ${formatMoney(budget.low, budget.currency)} to ${formatMoney(budget.high, budget.currency)} per person ${budgetNote}, excluding international flights. ${budget.summary} These are typical AI estimates, so check current prices before booking.`,
      }}
      currency={{
        base,
        target: local,
        options: RATE_CURRENCIES,
        onUpdateRequest: async (from, to) => {
          const result = await getExchangeRate(from, to);
          if (!result.ok) throw new Error(result.error);
          return result.data;
        },
      }}
    />
  );
}
