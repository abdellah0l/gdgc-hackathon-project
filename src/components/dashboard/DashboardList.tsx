"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertTriangle, PackageOpen, Plus, Search, SearchX, SlidersHorizontal } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FilterPanel } from "@/components/dashboard/FilterPanel";
import { TestCard } from "@/components/dashboard/TestCard";
import {
  applyFilters,
  countActive,
  NO_FILTERS,
  readFilters,
  writeFilters,
  type Filters,
} from "@/components/dashboard/filters";
import { cn } from "@/lib/utils";
import type { TestListItem } from "@/types";
import { trpc } from "@/utils/trpc";

const GRID = "grid gap-4 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 2xl:grid-cols-3";

function NewTestButton({ label = "New test" }: { label?: string }) {
  return (
    <Button size="lg" className="min-h-11" asChild>
      <Link href="/dashboard/new">
        <Plus aria-hidden />
        {label}
      </Link>
    </Button>
  );
}

function LoadingGrid() {
  return (
    <div className="px-4 py-6 md:px-6" role="status">
      <span className="sr-only">Loading your product tests</span>
      <div aria-hidden className="animate-pulse space-y-6 motion-reduce:animate-none">
        <div className="h-8 w-48 rounded-md bg-card" />
        <div className={GRID}>
          {[0, 1, 2, 3].map((key) => (
            <div key={key} className="h-80 rounded-lg bg-card" />
          ))}
        </div>
      </div>
    </div>
  );
}

function ProductBrowser({ items }: { items: TestListItem[] }) {
  const params = useSearchParams();
  const filters = readFilters(new URLSearchParams(params));
  const [search, setSearch] = useState(params.get("q") ?? "");
  const [showFilters, setShowFilters] = useState(false);

  const visible = applyFilters(items, filters, search);
  const active = countActive(filters);

  function save(nextFilters: Filters, nextSearch: string) {
    const query = writeFilters(nextFilters, nextSearch);
    window.history.replaceState(null, "", query ? `?${query}` : window.location.pathname);
  }

  function resetAll() {
    setSearch("");
    save(NO_FILTERS, "");
  }

  return (
    <div className="lg:grid lg:grid-cols-[auto_1fr] lg:grid-rows-[auto_1fr]">
      <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-6 md:px-6 lg:col-start-2">
        <h1 className="text-2xl font-semibold" aria-live="polite">
          {visible.length} product {visible.length === 1 ? "test" : "tests"}
        </h1>
        <NewTestButton />
        <div className="flex w-full gap-2">
          <div className="relative flex-1">
            <Search
              aria-hidden
              className="pointer-events-none absolute top-3.5 left-3 size-4 text-muted-foreground"
            />
            <Input
              type="search"
              aria-label="Search products"
              placeholder="Search products"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                save(filters, event.target.value);
              }}
              className="h-11 border-transparent bg-card pl-9 shadow-none"
            />
          </div>
          <Button
            variant="outline"
            size="lg"
            className="min-h-11 bg-card lg:hidden"
            aria-expanded={showFilters}
            aria-controls="product-filters"
            onClick={() => setShowFilters((open) => !open)}
          >
            <SlidersHorizontal aria-hidden />
            Filters{active > 0 ? ` (${active})` : ""}
          </Button>
        </div>
      </div>
      <FilterPanel
        id="product-filters"
        items={items}
        filters={filters}
        onChange={(next) => save(next, search)}
        onReset={() => save(NO_FILTERS, search)}
        className={cn(
          "lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:block lg:min-h-screen lg:w-72 lg:border-r lg:border-border",
          showFilters ? "mb-6 lg:mb-0" : "hidden",
        )}
      />

      <div className="min-w-0 px-4 pb-6 md:px-6 lg:col-start-2">
        {visible.length === 0 ? (
          <div className="flex flex-col items-center gap-4 rounded-lg bg-card px-4 py-12 text-center">
            <SearchX aria-hidden className="size-6 text-muted-foreground" />
            <div className="space-y-1">
              <h2 className="text-lg font-semibold">No product matches</h2>
              <p className="text-base text-muted-foreground">
                Try a wider ad budget or fewer filters.
              </p>
            </div>
            <Button variant="outline" size="lg" className="min-h-11" onClick={resetAll}>
              Clear search and filters
            </Button>
          </div>
        ) : (
          <ul className={GRID}>
            {visible.map((item, index) => (
              <li key={item.id}>
                <TestCard item={item} priority={index < 2} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export function DashboardList() {
  const query = trpc.tests.list.useQuery(undefined, { retry: false });

  if (query.isLoading) return <LoadingGrid />;

  if (query.error) {
    return (
      <div className="px-4 py-6 md:px-6">
        <div role="alert" className="flex flex-col items-start gap-4 rounded-lg bg-card p-4 md:p-6">
          <div className="flex items-center gap-2">
            <AlertTriangle aria-hidden className="text-destructive" />
            <h1 className="text-lg font-semibold">We could not load your tests</h1>
          </div>
          <p className="text-base text-muted-foreground">{query.error.message}</p>
          <Button
            variant="outline"
            size="lg"
            className="min-h-11"
            onClick={() => void query.refetch()}
          >
            Try again
          </Button>
        </div>
      </div>
    );
  }

  const items = query.data ?? [];

  if (items.length === 0) {
    return (
      <div className="px-4 py-6 md:px-6">
        <div className="flex flex-col items-center gap-4 rounded-lg bg-card px-4 py-16 text-center">
          <PackageOpen aria-hidden className="size-6 text-muted-foreground" />
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold">No tests yet</h1>
            <p className="max-w-prose text-base text-muted-foreground">
              Create your first test to see whether a product is worth buying stock for.
            </p>
          </div>
          <NewTestButton label="Create your first test" />
        </div>
      </div>
    );
  }

  return <ProductBrowser items={items} />;
}
