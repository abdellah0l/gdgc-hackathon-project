"use client";

import { useState } from "react";

import { formatDZD } from "@/components/format";

const BARS = 24;
const CHART_HEIGHT = 40;
const THUMB =
  "pointer-events-none absolute inset-x-0 bottom-0 h-5 w-full appearance-none bg-transparent outline-none " +
  "[&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:size-5 [&::-webkit-slider-thumb]:cursor-grab [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-solid [&::-webkit-slider-thumb]:border-primary [&::-webkit-slider-thumb]:bg-card " +
  "[&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:cursor-grab [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-solid [&::-moz-range-thumb]:border-primary [&::-moz-range-thumb]:bg-card " +
  "focus-visible:[&::-webkit-slider-thumb]:ring-4 focus-visible:[&::-webkit-slider-thumb]:ring-ring/30 focus-visible:[&::-moz-range-thumb]:ring-4 focus-visible:[&::-moz-range-thumb]:ring-ring/30";

/** The slider limits: the smallest and largest budget, rounded out to a whole step. */
export function budgetBounds(budgets: number[]) {
  const lowest = Math.min(...budgets);
  const highest = Math.max(...budgets);
  const step = Math.max(1, 10 ** Math.floor(Math.log10(Math.max(1, highest - lowest)) - 1));
  return {
    low: Math.floor(lowest / step) * step,
    high: Math.ceil(highest / step) * step,
    step,
  };
}

/** How many tests have each ad budget, with two handles to keep only a part of them. */
export function BudgetRange({
  budgets,
  min,
  max,
  onChange,
}: {
  budgets: number[];
  min: number | null;
  max: number | null;
  onChange: (min: number | null, max: number | null) => void;
}) {
  // While a handle moves only this panel updates. The list follows on release.
  const [draft, setDraft] = useState<{ from: number; to: number } | null>(null);
  const { low, high, step } = budgetBounds(budgets);

  const clamp = (value: number) => Math.min(high, Math.max(low, value));
  const from = draft?.from ?? clamp(min ?? low);
  const to = draft?.to ?? clamp(max ?? high);
  const span = high - low;
  const percent = (value: number) => ((value - low) / span) * 100;

  const counts = Array.from({ length: BARS }, () => 0);
  for (const budget of budgets) {
    counts[Math.min(BARS - 1, Math.floor(((budget - low) / span) * BARS))] += 1;
  }
  const peak = Math.max(...counts);

  function commit() {
    if (!draft) return;
    onChange(draft.from > low ? draft.from : null, draft.to < high ? draft.to : null);
    setDraft(null);
  }

  const handlers = { onPointerUp: commit, onKeyUp: commit, onBlur: commit };

  return (
    <div className="space-y-4">
      <div className="relative pb-2">
        <svg
          viewBox={`0 0 100 ${CHART_HEIGHT}`}
          preserveAspectRatio="none"
          aria-hidden
          className="mx-auto block h-16 w-full px-2"
        >
          {counts.map((count, index) => {
            const width = 100 / BARS;
            const start = low + (index * span) / BARS;
            const inside = start + span / BARS > from && start <= to;
            // An empty step keeps a small stub, so the axis stays readable.
            const height = count === 0 ? 2 : 8 + (count / peak) * (CHART_HEIGHT - 10);
            return (
              <rect
                key={index}
                x={index * width + width * 0.2}
                y={CHART_HEIGHT - height}
                width={width * 0.6}
                height={height}
                className={inside ? "fill-primary" : "fill-chart-3"}
              />
            );
          })}
          <rect
            x={percent(from)}
            y={CHART_HEIGHT - 1}
            width={Math.max(0, percent(to) - percent(from))}
            height={1}
            className="fill-primary"
          />
        </svg>
        <input
          type="range"
          aria-label="Lowest ad budget"
          aria-valuetext={formatDZD(from)}
          min={low}
          max={high}
          step={step}
          value={from}
          onChange={(event) =>
            setDraft({ from: Math.min(Number(event.target.value), to), to })
          }
          {...handlers}
          // Both handles at the far right: keep the lower one on top, or neither could move.
          className={`${THUMB} ${from >= high ? "z-10" : ""}`}
        />
        <input
          type="range"
          aria-label="Highest ad budget"
          aria-valuetext={formatDZD(to)}
          min={low}
          max={high}
          step={step}
          value={to}
          onChange={(event) =>
            setDraft({ from, to: Math.max(Number(event.target.value), from) })
          }
          {...handlers}
          className={THUMB}
        />
      </div>
      <dl className="grid grid-cols-2 gap-2 text-sm">
        <div className="rounded-md bg-muted px-3 py-2">
          <dt className="text-muted-foreground">From</dt>
          <dd className="font-semibold">{formatDZD(from)}</dd>
        </div>
        <div className="rounded-md bg-muted px-3 py-2">
          <dt className="text-muted-foreground">To</dt>
          <dd className="font-semibold">{formatDZD(to)}</dd>
        </div>
      </dl>
    </div>
  );
}
