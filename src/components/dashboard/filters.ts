import type { VerdictValue } from "@/components/dashboard/VerdictBadge";
import type { TestStatus } from "@/components/dashboard/StatusBadge";
import type { TestListItem } from "@/types";

export type Filters = {
  verdict: VerdictValue | null; // null = any
  decidedOnly: boolean;
  statuses: TestStatus[]; // empty = all
  min: number | null;
  max: number | null;
};

export const NO_FILTERS: Filters = {
  verdict: null,
  decidedOnly: false,
  statuses: [],
  min: null,
  max: null,
};

const VERDICT_VALUES = ["promising", "risky", "not_worth_it"] as const;
export const STATUS_VALUES = [
  "draft",
  "generating_video",
  "video_ready",
  "running",
  "finished",
  "failed",
] as const;

function readAmount(value: string | null): number | null {
  return value !== null && /^\d+$/.test(value) ? Number(value) : null;
}

/** Filters live in the URL, so going into a test and back keeps them. Unknown values are ignored. */
export function readFilters(params: URLSearchParams): Filters {
  const statuses = params.get("status")?.split(",") ?? [];
  return {
    verdict: VERDICT_VALUES.find((value) => value === params.get("verdict")) ?? null,
    decidedOnly: params.get("decided") === "1",
    statuses: STATUS_VALUES.filter((value) => statuses.includes(value)),
    min: readAmount(params.get("min")),
    max: readAmount(params.get("max")),
  };
}

export function writeFilters(filters: Filters, search: string): string {
  const params = new URLSearchParams();
  if (search.trim()) params.set("q", search.trim());
  if (filters.verdict) params.set("verdict", filters.verdict);
  if (filters.decidedOnly) params.set("decided", "1");
  if (filters.statuses.length > 0) params.set("status", filters.statuses.join(","));
  if (filters.min !== null) params.set("min", String(filters.min));
  if (filters.max !== null) params.set("max", String(filters.max));
  return params.toString();
}

export function countActive(filters: Filters): number {
  return (
    Number(filters.verdict !== null) +
    Number(filters.decidedOnly) +
    Number(filters.statuses.length > 0) +
    Number(filters.min !== null || filters.max !== null)
  );
}

export function applyFilters(
  items: TestListItem[],
  filters: Filters,
  search: string,
): TestListItem[] {
  const text = search.trim().toLowerCase();
  return items.filter(
    (item) =>
      (!text || item.productName.toLowerCase().includes(text)) &&
      (!filters.verdict || item.verdict === filters.verdict) &&
      (!filters.decidedOnly || item.verdict !== null) &&
      (filters.statuses.length === 0 || filters.statuses.includes(item.status)) &&
      (filters.min === null || item.adBudget >= filters.min) &&
      (filters.max === null || item.adBudget <= filters.max),
  );
}
