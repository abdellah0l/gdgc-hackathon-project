"use client";

import Image from "next/image";
import Link from "next/link";
import { AlertTriangle, ArrowRight, PackageOpen, Plus } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { DemoBadge } from "@/components/dashboard/DemoBadge";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { VerdictBadge } from "@/components/dashboard/VerdictBadge";
import { mockTestList } from "@/mocks/fixtures";
import { USE_MOCKS } from "@/mocks/mock-mode";
import type { TestListItem } from "@/types";
import { formatDate, formatDZD } from "@/components/format";
import { trpc } from "@/utils/trpc";

function spendWidthClass(spend: number, adBudget: number): string {
  if (adBudget <= 0) return "w-0";
  const percent = (spend / adBudget) * 100;
  if (percent >= 90) return "w-full";
  if (percent >= 60) return "w-3/4";
  if (percent >= 35) return "w-1/2";
  if (percent > 0) return "w-1/4";
  return "w-0";
}

function TestCard({ item }: { item: TestListItem }) {
  return (
    <Link
      href={`/dashboard/${item.id}`}
      className="group rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Card className="h-full gap-4 py-0 transition-colors group-hover:border-ring">
        <div className="relative aspect-video w-full overflow-hidden rounded-t-lg bg-muted">
          <Image
            src={item.imageUrl}
            alt={item.productName}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
        <CardHeader className="px-4">
          <CardTitle className="text-lg">{item.productName}</CardTitle>
          <div className="flex flex-wrap gap-2 pt-1">
            <StatusBadge status={item.status} />
            {item.source === "simulated" ? <DemoBadge /> : null}
            {item.verdict ? <VerdictBadge verdict={item.verdict} /> : null}
          </div>
        </CardHeader>
        <CardContent className="space-y-3 px-4">
          <div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Ad spend</span>
              <span className="font-medium">
                {formatDZD(item.spend)} / {formatDZD(item.adBudget)}
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-muted">
              <div
                className={`h-full rounded-full bg-primary ${spendWidthClass(item.spend, item.adBudget)}`}
              />
            </div>
          </div>
          <p className="text-sm text-muted-foreground">
            Created {formatDate(item.createdAt)}
          </p>
        </CardContent>
        <CardFooter className="px-4 pb-6">
          <Button variant="outline" size="lg" asChild className="w-full">
            <span>
              View test
              <ArrowRight aria-hidden className="transition-transform group-hover:translate-x-1 motion-reduce:transform-none" />
            </span>
          </Button>
        </CardFooter>
      </Card>
    </Link>
  );
}

function LoadingGrid() {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3" aria-hidden>
      {[0, 1, 2].map((key) => (
        <Card key={key} className="h-80 animate-pulse py-0">
          <div className="aspect-video w-full rounded-t-lg bg-muted" />
          <div className="space-y-4 px-4 pt-4">
            <div className="h-4 w-2/3 rounded bg-muted" />
            <div className="h-4 w-1/2 rounded bg-muted" />
            <div className="h-2 w-full rounded bg-muted" />
          </div>
        </Card>
      ))}
    </div>
  );
}

export function DashboardList() {
  const query = trpc.tests.list.useQuery(undefined, {
    enabled: !USE_MOCKS,
    retry: false,
  });

  const isLoading = !USE_MOCKS && query.isLoading;
  const data = USE_MOCKS ? mockTestList : query.data;

  return (
    <main className="dark min-h-screen bg-background text-foreground">
      <div className="mx-auto w-full max-w-6xl px-4 py-12 md:px-6">
        <div className="flex flex-col gap-6 pb-12 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <Badge variant="outline">Seller dashboard</Badge>
            <h1 className="text-4xl font-bold">Your product tests</h1>
            <p className="max-w-prose text-base text-muted-foreground">
              Every test turns your ad budget into a clear buy, risky or not-worth-it
              verdict.
            </p>
          </div>
          <Button size="lg" asChild>
            <Link href="/dashboard/new">
              <Plus aria-hidden />
              New test
            </Link>
          </Button>
        </div>

        {isLoading ? <LoadingGrid /> : null}

        {!isLoading && query.error ? (
          <Card>
            <CardContent className="flex flex-col items-start gap-4 px-4 py-6 sm:px-6">
              <div className="flex items-center gap-2">
                <AlertTriangle aria-hidden className="text-destructive" />
                <h2 className="text-lg font-semibold">We could not load your tests</h2>
              </div>
              <p className="text-sm text-muted-foreground">{query.error.message}</p>
              <Button variant="outline" size="lg" onClick={() => void query.refetch()}>
                Try again
              </Button>
            </CardContent>
          </Card>
        ) : null}

        {!isLoading && !query.error && data?.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center gap-4 px-4 py-12 text-center sm:px-6">
              <PackageOpen aria-hidden className="size-8 text-muted-foreground" />
              <div className="space-y-1">
                <h2 className="text-2xl font-semibold">No tests yet</h2>
                <p className="text-base text-muted-foreground">
                  Create your first test to see whether a product is worth buying stock for.
                </p>
              </div>
              <Button size="lg" asChild>
                <Link href="/dashboard/new">
                  <Plus aria-hidden />
                  Create your first test
                </Link>
              </Button>
            </CardContent>
          </Card>
        ) : null}

        {!isLoading && !query.error && data && data.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {data.map((item) => (
              <TestCard key={item.id} item={item} />
            ))}
          </div>
        ) : null}
      </div>
    </main>
  );
}
