"use client";

import type { ReactNode } from "react";
import { ChevronDown, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { BudgetRange, budgetBounds } from "@/components/dashboard/BudgetRange";
import { STATUS } from "@/components/dashboard/StatusBadge";
import { VERDICTS, type VerdictValue } from "@/components/dashboard/VerdictBadge";
import {
  countActive,
  STATUS_VALUES,
  type Filters,
} from "@/components/dashboard/filters";
import { cn } from "@/lib/utils";
import type { TestListItem } from "@/types";

const VERDICT_OPTIONS: { value: VerdictValue | null; label: string }[] = [
  { value: null, label: "Any" },
  ...(Object.keys(VERDICTS) as VerdictValue[]).map((value) => ({
    value,
    label: VERDICTS[value].label,
  })),
];

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details open className="group border-t border-border py-4">
      <summary className="flex min-h-8 cursor-pointer list-none items-center justify-between rounded-md text-sm text-muted-foreground uppercase outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown
          aria-hidden
          className="size-4 transition-transform group-open:rotate-180 motion-reduce:transition-none"
        />
      </summary>
      <div className="pt-3 pb-2">{children}</div>
    </details>
  );
}

export function FilterPanel({
  id,
  items,
  filters,
  onChange,
  onReset,
  className,
}: {
  id: string;
  items: TestListItem[];
  filters: Filters;
  onChange: (filters: Filters) => void;
  onReset: () => void;
  className?: string;
}) {
  const budgets = items.map((item) => item.adBudget);
  const { low, high } = budgetBounds(budgets);
  const statuses = STATUS_VALUES.map((value) => ({
    value,
    count: items.filter((item) => item.status === value).length,
  })).filter(({ value, count }) => count > 0 || filters.statuses.includes(value));

  return (
    <aside id={id} aria-label="Filters" className={cn("bg-card px-4 py-4 md:px-6", className)}>
      <div className="flex min-h-11 items-center justify-between pb-2">
        <h2 className="text-lg font-semibold">Filter by</h2>
        <Button
          variant="ghost"
          className="text-muted-foreground"
          disabled={countActive(filters) === 0}
          onClick={onReset}
        >
          Reset all
          <X aria-hidden />
        </Button>
      </div>

      <Section title="Verdict">
        <fieldset className="flex flex-wrap gap-2">
          <legend className="sr-only">Verdict</legend>
          {VERDICT_OPTIONS.map(({ value, label }) => (
            <label
              key={label}
              className="flex min-h-11 cursor-pointer items-center rounded-md border border-border px-3 text-sm transition-colors hover:border-input has-checked:border-primary has-checked:font-medium has-focus-visible:ring-2 has-focus-visible:ring-ring lg:min-h-10"
            >
              <input
                type="radio"
                name="verdict"
                className="sr-only"
                checked={filters.verdict === value}
                onChange={() => onChange({ ...filters, verdict: value })}
              />
              {label}
            </label>
          ))}
        </fieldset>
      </Section>

      <label className="flex min-h-16 cursor-pointer items-center justify-between gap-4 border-t border-border py-4 text-sm text-muted-foreground uppercase">
        Verdict ready only
        <input
          type="checkbox"
          role="switch"
          className="peer sr-only"
          checked={filters.decidedOnly}
          onChange={(event) => onChange({ ...filters, decidedOnly: event.target.checked })}
        />
        <span
          aria-hidden
          className="flex h-6 w-11 shrink-0 items-center rounded-full bg-input p-1 transition-colors peer-checked:justify-end peer-checked:bg-primary peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2"
        >
          <span className="size-4 rounded-full bg-card" />
        </span>
      </label>

      {high > low ? (
        <Section title="Ad budget">
          <BudgetRange
            budgets={budgets}
            min={filters.min}
            max={filters.max}
            onChange={(min, max) => onChange({ ...filters, min, max })}
          />
        </Section>
      ) : null}

      <Section title="Status">
        <fieldset className="grid grid-cols-2 gap-x-4 lg:grid-cols-1">
          <legend className="sr-only">Status</legend>
          {statuses.map(({ value, count }) => (
            <label key={value} className="flex min-h-11 cursor-pointer items-center gap-3 text-base lg:min-h-10">
              <input
                type="checkbox"
                className="size-5 accent-primary outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                checked={filters.statuses.includes(value)}
                onChange={(event) =>
                  onChange({
                    ...filters,
                    statuses: event.target.checked
                      ? [...filters.statuses, value]
                      : filters.statuses.filter((status) => status !== value),
                  })
                }
              />
              {STATUS[value].label}
              <span className="text-sm text-muted-foreground">({count})</span>
            </label>
          ))}
        </fieldset>
      </Section>
    </aside>
  );
}

