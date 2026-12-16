"use client";

import Insights from "@/components/Insights";
import { getExchangeRate } from "@/app/actions/rates";
import { CURRENCIES } from "@/lib/currencies";
import type { TripInsights } from "@/lib/trip-types";
import { formatMoney } from "@/lib/trip-helpers";

// The Figma insights card (best time, currency and budget) filled with
// the AI's estimates and live exchange rates. The trip's weather is saved but
// not shown for now: pass it to Insights as `weather` to bring the chart back.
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
  const { bestTime, budget } = insights;
  const base = CURRENCIES.includes(budget.currency) ? budget.currency : currency || "USD";
  // Empty when an older trip didn't record it: then the visitor chooses.
  const local = CURRENCIES.includes(budget.localCurrency) ? budget.localCurrency : "";

  return (
    <Insights
      className={className}
      title={place}
      bestTime={bestTime}
      budget={{
        summary: `Estimated ${formatMoney(budget.low, budget.currency)} to ${formatMoney(budget.high, budget.currency)} per person ${budgetNote}, excluding international flights. ${budget.summary} These are typical AI estimates, so check current prices before booking.`,
      }}
      currency={{
        base,
        target: local,
        options: CURRENCIES,
        getRate: getExchangeRate,
      }}
    />
  );
}
