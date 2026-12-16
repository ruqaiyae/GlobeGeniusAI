"use client";

import { useEffect, useId, useMemo, useState } from "react";
import {
  CalendarDaysIcon,
  BanknotesIcon,
  CloudIcon,
  CurrencyDollarIcon,
  ChevronDownIcon,
} from "@heroicons/react/24/outline";
import { currencyName } from "@/lib/currencies";
import type { ActionResult } from "@/lib/trip-types";

type WeatherPoint = { month: string; value: number }; // e.g., temp or index per month (Jan to Dec)

type InsightsProps = {
  /** ex. "Paris, France" */
  title: string;

  bestTime: {
    /** ex. "March to May" */
    range: string;
    /** ex. "Pleasant weather and cherry blossoms in spring" */
    summary: string;
  };

  /** optional: leave it out to hide the chart */
  weather?: {
    /** 12 points, Jan..Dec */
    series: WeatherPoint[];
    /** optional label shown on the card header (default: "Weather") */
    label?: string;
    /** optional unit for the screen reader summary, e.g. "°C" */
    unit?: string;
  };

  budget: {
    /** small blurb under the Budget header */
    summary: string; // e.g., "The trip may range from x USD to y USD."
  };

  /** Currency section inputs */
  currency?: {
    /** default amount in the input */
    defaultAmount?: number;
    /** 3-letter ISO for base, e.g. "USD" */
    base?: string;
    /** 3-letter ISO for target, e.g. "JPY". Empty lets the visitor choose. */
    target?: string;
    /** list of selectable codes. If omitted we fall back to a small sensible list. */
    options?: string[];
    /** Looks up how much 1 unit of `from` is worth in `to`. */
    getRate: (from: string, to: string) => Promise<ActionResult<number>>;
  };

  /** optional className to let you position the component anywhere */
  className?: string;
};

/* ------------------------------ UI Helpers ------------------------------ */

const Card = ({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) => (
  <div
    className={[
      "rounded-2xl bg-white shadow-sm ring-1 ring-line",
      "p-6",
      className,
    ].join(" ")}
  >
    {children}
  </div>
);

function MiniSparkline({ points }: { points: WeatherPoint[] }) {
  // normalize values to [0..1] for a smooth tiny chart
  const { d } = useMemo(() => {
    const vals = points.map((p) => p.value);
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    const norm = (v: number) => (max === min ? 0.5 : (v - min) / (max - min));

    const width = 260;
    const height = 80;
    const step = width / Math.max(1, points.length - 1);

    const path = points
      .map((p, i) => {
        const x = i * step;
        const y = height - norm(p.value) * (height - 8) - 4;
        return `${i === 0 ? "M" : "L"}${x.toFixed(2)},${y.toFixed(2)}`;
      })
      .join(" ");

    return { d: path };
  }, [points]);

  return (
    <svg viewBox="0 0 260 80" className="h-20 w-full" aria-hidden="true">
      <path d={d} fill="none" stroke="#06245C" strokeWidth="2.5" />
    </svg>
  );
}

/** One sentence describing the chart, for screen readers. */
function describeWeather(points: WeatherPoint[], unit = "") {
  if (points.length === 0) return "No weather data.";
  const warmest = points.reduce((a, b) => (b.value > a.value ? b : a));
  const coolest = points.reduce((a, b) => (b.value < a.value ? b : a));
  return `Typical highs range from ${coolest.value}${unit} in ${coolest.month} to ${warmest.value}${unit} in ${warmest.month}.`;
}

/* ------------------------------ Currency functionality ----------------------------- */

const DEFAULT_CURRENCIES = ["USD", "EUR", "GBP", "JPY", "CAD", "AUD"];

// Converts as soon as it opens, and again whenever a currency changes.
function CurrencyConverter({
  defaultAmount = 1,
  base = "USD",
  target = "",
  options = DEFAULT_CURRENCIES,
  getRate,
}: NonNullable<InsightsProps["currency"]>) {
  const id = useId();
  const [amount, setAmount] = useState<number>(defaultAmount);
  const [from, setFrom] = useState(base);
  const [to, setTo] = useState(target);
  const [attempt, setAttempt] = useState(0); // goes up when "Try again" is pressed
  // Remembers which pair a rate belongs to, so an old one is never shown.
  const [result, setResult] = useState<{ pair: string; rate?: number; error?: string } | null>(null);

  const pair = `${from}-${to}-${attempt}`;
  useEffect(() => {
    if (!to) return;
    let cancelled = false;
    getRate(from, to)
      .then((r) => !cancelled && setResult(r.ok ? { pair, rate: r.data } : { pair, error: r.error }))
      .catch(() => !cancelled && setResult({ pair, error: "Couldn't get exchange rates right now. Please try again." }));
    return () => {
      cancelled = true;
    };
  }, [from, to, pair, getRate]);

  const current = result?.pair === pair ? result : null;
  const rate = current?.rate;
  // Small amounts need more decimals: 1 IDR is 0.00006 USD.
  const show = (n: number) =>
    n.toLocaleString("en-US", n >= 1 || n === 0 ? { maximumFractionDigits: 2 } : { maximumSignificantDigits: 3 });
  const converted = rate !== undefined && !Number.isNaN(amount) ? show(amount * rate) : "";

  return (
    <div className="mt-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <label htmlFor={`${id}-amount`} className="sr-only">
            Amount
          </label>
          <input
            id={`${id}-amount`}
            type="number"
            inputMode="decimal"
            className="w-24 rounded-xl border border-field bg-white px-3 py-2 text-navy focus:outline-none focus:ring-2 focus:ring-[#06245C]"
            value={Number.isNaN(amount) ? "" : amount}
            onChange={(e) => setAmount(parseFloat(e.target.value))}
            min={0}
          />
          <Select label="From currency" value={from} onChange={setFrom} options={options} />
        </div>

        <div className="text-muted" aria-hidden="true">
          =
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor={`${id}-result`} className="sr-only">
            Converted amount
          </label>
          <input
            id={`${id}-result`}
            readOnly
            value={converted}
            placeholder="?"
            className="w-28 rounded-xl border border-field bg-sky px-3 py-2 text-navy"
          />
          <Select label="To currency" value={to} onChange={setTo} options={options} />
        </div>
      </div>

      <div aria-live="polite" className="mt-3 text-sm text-muted">
        {!to ? (
          "Choose the currency you'll spend there."
        ) : current?.error ? (
          <>
            {current.error}{" "}
            <button
              type="button"
              onClick={() => setAttempt((n) => n + 1)}
              className="cursor-pointer font-semibold text-navy underline underline-offset-4"
            >
              Try again
            </button>
          </>
        ) : rate === undefined ? (
          "Getting today's rate..."
        ) : (
          `1 ${currencyName(from)} = ${show(rate)} ${currencyName(to)}`
        )}
      </div>
    </div>
  );
}

function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
}) {
  return (
    <div className="relative">
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="appearance-none rounded-xl border border-field bg-white px-3 py-2 pr-9 text-navy focus:outline-none focus:ring-2 focus:ring-[#06245C]"
      >
        {!value && <option value="">Choose</option>}
        {options.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>
      <ChevronDownIcon className="pointer-events-none absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
    </div>
  );
}

/* --------------------------------- Main --------------------------------- */

export default function Insights({
  title,
  bestTime,
  weather,
  budget,
  currency,
  className = "",
}: InsightsProps) {
  return (
    <section
      className={[
        "rounded-xl border border-line bg-sky font-montserrat px-4 py-8 sm:px-10 sm:py-10",
        className,
      ].join(" ")}
      aria-label={`${title} insights`}
    >
      <h2 className="text-center text-3xl font-semibold text-navy sm:text-5xl">{title}</h2>

      {/* Best time and currency: side by side when there is room */}
      <div className="mt-8 grid gap-6 grid-cols-[repeat(auto-fit,minmax(min(100%,17rem),1fr))]">
        <Card>
          <div className="flex items-center gap-2">
            <CalendarDaysIcon className="w-6 text-[#06245C]" aria-hidden="true" />
            <h3 className="text-lg font-semibold text-navy">Best Time to Visit</h3>
          </div>
          <p className="mt-3 text-xl font-semibold text-[#06245C]">{bestTime.range}</p>
          <p className="mt-2 text-muted">{bestTime.summary}</p>
        </Card>

        {/* Currency of the destination */}
        {currency && (
          <Card>
            <div className="flex items-center gap-2">
              <BanknotesIcon className="w-6 text-navy" aria-hidden="true" />
              <h3 className="text-lg font-semibold text-navy">Local Currency</h3>
            </div>
            {currency.target && currency.target === (currency.base ?? "USD") ? (
              <p className="mt-3 text-muted">
                You&apos;ll spend the {currencyName(currency.target)} ({currency.target}) here, the same currency as the
                budget below.
              </p>
            ) : (
              <CurrencyConverter {...currency} />
            )}
          </Card>
        )}
      </div>

      {/* Weather, only when given */}
      {weather && (
        <Card className="mt-6">
          <div className="flex items-center gap-2">
            <CloudIcon className="w-6 text-muted" aria-hidden="true" />
            <h3 className="text-lg font-semibold text-navy">{weather.label ?? "Weather"}</h3>
          </div>
          <p className="sr-only">{describeWeather(weather.series, weather.unit)}</p>
          <div className="mt-4">
            <MiniSparkline points={weather.series} />
          </div>
          {/* Month labels under chart */}
          <div className="mt-1 flex justify-between gap-0.5 text-[10px] text-muted sm:text-xs" aria-hidden="true">
            {weather.series.map((p) => (
              <span key={p.month} className="whitespace-nowrap">
                {p.month}
              </span>
            ))}
          </div>
        </Card>
      )}

      {/* Budget */}
      <Card className="mt-6">
        <div className="flex items-center gap-2">
          <CurrencyDollarIcon className="w-6 text-[#06245C]" aria-hidden="true" />
          <h3 className="text-lg font-semibold text-navy">Budget</h3>
        </div>
        <p className="mt-2 text-muted">{budget.summary}</p>
      </Card>
    </section>
  );
}
