"use client";

import { useId, useMemo, useState } from "react";
import {
  CalendarDaysIcon,
  CloudIcon,
  CurrencyDollarIcon,
  ChevronDownIcon,
} from "@heroicons/react/24/outline";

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

  weather: {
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
    /** 3-letter ISO for target, e.g. "JPY" */
    target?: string;
    /** latest known conversion rate (base -> target). If missing, the result stays empty until Update */
    rate?: number | null;
    /** list of selectable codes. If omitted we fall back to a small sensible list. */
    options?: string[];
    /**
     * Called when the user clicks "Update Rates". Return the new rate to show it,
     * or throw an Error whose message is shown to the user.
     */
    onUpdateRequest?: (base: string, target: string) => void | number | Promise<void | number>;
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
      "rounded-2xl bg-white shadow-sm ring-1 ring-black/5",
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
      <path d={d} fill="none" stroke="#0d1b2a" strokeWidth="2.5" />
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

function CurrencyConverter({
  defaultAmount = 1,
  base = "USD",
  target = "JPY",
  rate: initialRate = null,
  options,
  onUpdateRequest,
}: NonNullable<InsightsProps["currency"]>) {
  const id = useId();
  const currencyOptions = useMemo(() => {
    const list = options ?? DEFAULT_CURRENCIES;
    // Make sure the starting currencies are always in the list
    return [...new Set([base, target, ...list])];
  }, [options, base, target]);

  const [amount, setAmount] = useState<number>(defaultAmount);
  const [from, setFrom] = useState(base);
  const [to, setTo] = useState(target);
  const [rate, setRate] = useState<number | null>(initialRate);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [error, setError] = useState("");

  const converted =
    rate !== null && !Number.isNaN(amount)
      ? (amount * rate).toLocaleString(undefined, { maximumFractionDigits: 2 })
      : "";

  // A rate only fits the pair it was fetched for, so clear it when either changes.
  function changeFrom(v: string) {
    setFrom(v);
    setRate(null);
  }
  function changeTo(v: string) {
    setTo(v);
    setRate(null);
  }

  async function update() {
    if (!onUpdateRequest) return;
    setStatus("loading");
    setError("");
    try {
      const result = await onUpdateRequest(from, to);
      if (typeof result === "number") setRate(result);
      setStatus("idle");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't update rates.");
      setStatus("error");
    }
  }

  return (
    <div className="mt-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
        <div className="flex items-center gap-2">
          <label htmlFor={`${id}-amount`} className="sr-only">
            Amount
          </label>
          <input
            id={`${id}-amount`}
            type="number"
            inputMode="decimal"
            className="w-24 rounded-xl border border-gray-400 bg-white px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0d1b2a]"
            value={Number.isNaN(amount) ? "" : amount}
            onChange={(e) => setAmount(parseFloat(e.target.value))}
            min={0}
          />
          <Select label="From currency" value={from} onChange={changeFrom} options={currencyOptions} />
        </div>

        <div className="hidden items-center justify-center text-gray-700 sm:flex" aria-hidden="true">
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
            className="w-28 rounded-xl border border-gray-400 bg-gray-50 px-3 py-2 text-gray-900"
          />
          <Select label="To currency" value={to} onChange={changeTo} options={currencyOptions} />
        </div>
      </div>

      {onUpdateRequest && (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={update}
            disabled={status === "loading"}
            className="inline-flex items-center rounded-2xl bg-[#010a46] px-5 py-2.5 font-semibold text-white disabled:opacity-60 cursor-pointer"
          >
            {status === "loading" ? "Updating..." : "Update Rates"}
          </button>
          <p aria-live="polite" className="text-sm text-gray-700">
            {status === "error" ? error : rate === null ? "Press Update Rates to convert." : ""}
          </p>
        </div>
      )}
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
        className="appearance-none rounded-xl border border-gray-400 bg-white px-3 py-2 pr-9 text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0d1b2a]"
      >
        {options.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>
      <ChevronDownIcon className="pointer-events-none absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-600" />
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
        "rounded-xl border-[3px] border-[#0d1b2a] bg-[#f6f8fb] font-montserrat px-4 py-8 sm:px-10 sm:py-10",
        className,
      ].join(" ")}
      aria-label={`${title} insights`}
    >
      <h2 className="text-center text-3xl font-semibold text-coral-text sm:text-5xl">{title}</h2>

      {/* Best time */}
      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        <Card>
          <div className="flex items-center gap-2">
            <CalendarDaysIcon className="w-6 text-[#0d1b2a]" aria-hidden="true" />
            <h3 className="text-lg font-semibold text-gray-900">Best Time to Visit</h3>
          </div>
          <p className="mt-3 text-xl font-semibold text-[#0d1b2a]">{bestTime.range}</p>
          <p className="mt-2 text-gray-700">{bestTime.summary}</p>
        </Card>

        {/* Weather */}
        <Card>
          <div className="flex items-center gap-2">
            <CloudIcon className="w-6 text-gray-700" aria-hidden="true" />
            <h3 className="text-lg font-semibold text-gray-900">{weather.label ?? "Weather"}</h3>
          </div>
          <p className="sr-only">{describeWeather(weather.series, weather.unit)}</p>
          <div className="mt-4">
            <MiniSparkline points={weather.series} />
          </div>
          {/* Month labels under chart */}
          <div className="mt-1 flex justify-between gap-0.5 text-[10px] text-gray-700 sm:text-xs" aria-hidden="true">
            {weather.series.map((p) => (
              <span key={p.month} className="whitespace-nowrap">
                {p.month}
              </span>
            ))}
          </div>
        </Card>
      </div>

      {/* Budget */}
      <Card className="mt-6">
        <div className="flex items-center gap-2">
          <CurrencyDollarIcon className="w-6 text-[#0d1b2a]" aria-hidden="true" />
          <h3 className="text-lg font-semibold text-gray-900">Budget</h3>
        </div>
        <p className="mt-2 text-gray-700">{budget.summary}</p>

        {currency && (
          <CurrencyConverter
            defaultAmount={currency.defaultAmount ?? 1}
            base={currency.base ?? "USD"}
            target={currency.target ?? "JPY"}
            rate={currency.rate ?? null}
            options={currency.options}
            onUpdateRequest={currency.onUpdateRequest}
          />
        )}
      </Card>
    </section>
  );
}
