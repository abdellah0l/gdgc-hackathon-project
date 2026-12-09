"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Clock,
  ExternalLink,
  Loader2,
  RefreshCw,
  Sparkles,
  TriangleAlert,
} from "lucide-react";
import toast from "react-hot-toast";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DailyChart } from "@/components/dashboard/DailyChart";
import { DemoBadge } from "@/components/dashboard/DemoBadge";
import { StatCard } from "@/components/dashboard/StatCard";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { VerdictBadge } from "@/components/dashboard/VerdictBadge";
import { mockTestDetail } from "@/mocks/fixtures";
import { USE_MOCKS } from "@/mocks/mock-mode";
import { trpc } from "@/utils/trpc";
import {
  formatDate,
  formatDateTime,
  formatDZD,
  formatNumber,
  formatPercent,
} from "@/components/format";

type Scenario = "promising" | "risky" | "weak";

function PageShell({ children }: { children: ReactNode }) {
  return (
    <main className="dark min-h-screen bg-background text-foreground">
      <div className="mx-auto w-full max-w-6xl px-4 py-12 md:px-6">{children}</div>
    </main>
  );
}

function BackLink() {
  return (
    <Link
      href="/dashboard"
      className="inline-flex items-center gap-2 rounded-md text-sm text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <ArrowLeft aria-hidden className="size-4" />
      Back to dashboard
    </Link>
  );
}

function DetailSkeleton() {
  return (
    <div className="animate-pulse space-y-6 pt-8" aria-hidden>
      <div className="flex gap-4">
        <div className="size-24 rounded-lg bg-muted" />
        <div className="flex-1 space-y-3">
          <div className="h-4 w-32 rounded bg-muted" />
          <div className="h-8 w-1/2 rounded bg-muted" />
          <div className="h-4 w-2/3 rounded bg-muted" />
        </div>
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="h-48 rounded-lg bg-muted lg:col-span-2" />
        <div className="h-48 rounded-lg bg-muted" />
      </div>
    </div>
  );
}

export function TestDetail({ testId }: { testId: string }) {
  const [scenario, setScenario] = useState<Scenario>("promising");
  const utils = trpc.useUtils();

  const query = trpc.tests.byId.useQuery(
    { testId },
    { enabled: !USE_MOCKS, retry: false },
  );

  const simulate = trpc.tests.simulate.useMutation({
    onSuccess: () => {
      toast.success("Demo simulation finished");
      void utils.tests.byId.invalidate({ testId });
      void utils.tests.list.invalidate();
    },
    onError: (error) => toast.error(error.message),
  });

  const compute = trpc.tests.computeVerdict.useMutation({
    onSuccess: () => {
      toast.success("Verdict recomputed");
      void utils.tests.byId.invalidate({ testId });
      void utils.tests.list.invalidate();
    },
    onError: (error) => toast.error(error.message),
  });

  const data = USE_MOCKS ? mockTestDetail : query.data;
  const isLoading = !USE_MOCKS && query.isLoading;
  const error = USE_MOCKS ? null : query.error;

  function handleSimulate() {
    if (USE_MOCKS) {
      toast.success(`Demo mode: ${scenario} simulation requested`);
      return;
    }
    simulate.mutate({ testId, scenario });
  }

  function handleCompute() {
    if (USE_MOCKS) {
      toast.success("Demo mode: verdict recomputed");
      return;
    }
    compute.mutate({ testId });
  }

  if (isLoading) {
    return (
      <PageShell>
        <BackLink />
        <DetailSkeleton />
      </PageShell>
    );
  }

  if (error) {
    return (
      <PageShell>
        <BackLink />
        <Card className="mt-8">
          <CardContent className="flex flex-col items-start gap-4 px-4 py-6 sm:px-6">
            <div className="flex items-center gap-2">
              <AlertTriangle aria-hidden className="text-destructive" />
              <h1 className="text-lg font-semibold">This test could not be loaded</h1>
            </div>
            <p className="text-sm text-muted-foreground">{error.message}</p>
            <Button variant="outline" size="lg" onClick={() => void query.refetch()}>
              Try again
            </Button>
          </CardContent>
        </Card>
      </PageShell>
    );
  }

  if (!data) {
    return (
      <PageShell>
        <BackLink />
        <Card className="mt-8">
          <CardContent className="px-4 py-6 sm:px-6">
            <p className="text-base">This test is not available.</p>
          </CardContent>
        </Card>
      </PageShell>
    );
  }

  const { test, product, totals, stats, daily, orders, verdict, isDemoData } = data;
  const latestOrderAt = orders.reduce<string>(
    (latest, order) => (order.createdAt > latest ? order.createdAt : latest),
    "",
  );
  const isStale =
    verdict !== null &&
    latestOrderAt !== "" &&
    new Date(latestOrderAt).getTime() > new Date(verdict.computedAt).getTime();
  const busy = simulate.isPending || compute.isPending;

  return (
    <PageShell>
      <BackLink />

      <header className="grid gap-6 py-8 md:grid-cols-[auto_1fr] md:items-start">
        <Image
          src={product.imageUrl}
          alt={product.name}
          width={160}
          height={160}
          className="size-24 rounded-lg border border-border object-cover md:size-32"
        />
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={test.status} />
            {isDemoData ? <DemoBadge /> : null}
            {verdict ? <VerdictBadge verdict={verdict.verdict} /> : null}
          </div>
          <h1 className="text-4xl font-bold">{product.name}</h1>
          <p className="max-w-prose text-base text-muted-foreground">
            {product.description}
          </p>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <span>
              Price <strong>{formatDZD(product.sellingPrice)}</strong>
            </span>
            <span>
              Unit cost <strong>{formatDZD(product.baseCost)}</strong>
            </span>
            <span>
              Margin <strong>{formatDZD(stats.margin)}</strong>
            </span>
          </div>
          {test.errorMessage ? (
            <p className="flex items-center gap-2 text-sm text-destructive">
              <TriangleAlert aria-hidden className="size-4" />
              {test.errorMessage}
            </p>
          ) : null}
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="text-lg">Verdict</CardTitle>
                {verdict ? <VerdictBadge verdict={verdict.verdict} /> : null}
              </div>
            </CardHeader>
            <CardContent className="space-y-4 px-4 sm:px-6">
              {verdict ? (
                <>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div>
                      <p className="text-sm text-muted-foreground">Confidence</p>
                      <p className="text-lg font-semibold capitalize">{verdict.confidence}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Units to buy</p>
                      <p className="text-lg font-semibold">
                        {formatNumber(verdict.unitsToBuy)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Expected profit</p>
                      <p className="text-lg font-semibold">
                        {formatDZD(verdict.expectedProfit)}
                      </p>
                    </div>
                  </div>
                  <p className="max-w-prose text-base">{verdict.explanation}</p>
                  {isStale ? (
                    <p className="flex items-start gap-2 text-sm text-muted-foreground">
                      <AlertTriangle aria-hidden className="mt-0.5 size-4 shrink-0" />
                      New orders arrived after this verdict. Recompute it before deciding.
                    </p>
                  ) : null}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
                    <span className="inline-flex items-center gap-2">
                      <Clock aria-hidden className="size-4" />
                      Computed {formatDateTime(verdict.computedAt)}
                    </span>
                    {isStale ? (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleCompute}
                        disabled={busy}
                      >
                        Recompute
                      </Button>
                    ) : null}
                  </div>
                </>
              ) : (
                <p className="max-w-prose text-sm text-muted-foreground">
                  No verdict yet. Run a simulation, then recompute to get the buy
                  recommendation and expected profit.
                </p>
              )}
            </CardContent>
          </Card>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <StatCard label="Margin" value={formatDZD(stats.margin)} />
            <StatCard label="Margin rate" value={formatPercent(stats.marginPct)} />
            <StatCard label="Click rate" value={formatPercent(stats.clickRate)} />
            <StatCard label="Order rate" value={formatPercent(stats.orderRate)} />
            <StatCard
              label="Cost per order"
              value={stats.costPerOrder === null ? "—" : formatDZD(stats.costPerOrder)}
              hint={`Break-even ${formatDZD(stats.breakEvenCostPerOrder)}`}
            />
            <StatCard
              label="Test window"
              value={`${test.durationDays} days`}
              hint={
                test.startedAt && test.endedAt
                  ? `${formatDate(test.startedAt)} – ${formatDate(test.endedAt)}`
                  : "Not started yet"
              }
            />
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Clicks and orders per day</CardTitle>
              <CardDescription>Totals are always summed from these daily rows.</CardDescription>
            </CardHeader>
            <CardContent className="px-4 sm:px-6">
              <DailyChart daily={daily} />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Actions</CardTitle>
              <CardDescription>Every simulation is labelled as demo data.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 px-4 sm:px-6">
              <div className="space-y-2">
                <Label htmlFor="scenario">Simulation scenario</Label>
                <Select
                  value={scenario}
                  onValueChange={(value) => setScenario(value as Scenario)}
                >
                  <SelectTrigger id="scenario" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="promising">Promising</SelectItem>
                    <SelectItem value="risky">Risky</SelectItem>
                    <SelectItem value="weak">Weak</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button
                size="lg"
                className="w-full"
                onClick={handleSimulate}
                disabled={busy || test.status === "generating_video"}
              >
                {simulate.isPending ? (
                  <Loader2 aria-hidden className="animate-spin motion-reduce:animate-none" />
                ) : (
                  <Sparkles aria-hidden />
                )}
                Run simulation
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="w-full"
                onClick={handleCompute}
                disabled={busy || totals.views === 0}
              >
                <RefreshCw aria-hidden />
                Recompute verdict
              </Button>
              {totals.views === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Add views with a simulation before computing a verdict.
                </p>
              ) : null}
              <Button variant="ghost" size="lg" asChild className="w-full">
                <Link href={`/p/${test.landingSlug}`} target="_blank" rel="noreferrer">
                  <ExternalLink aria-hidden />
                  Open pre-order page
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Totals</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4 px-4 sm:px-6">
              <div>
                <p className="text-sm text-muted-foreground">Spend</p>
                <p className="text-lg font-semibold">{formatDZD(totals.spend)}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Ad budget</p>
                <p className="text-lg font-semibold">{formatDZD(test.adBudget)}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Views</p>
                <p className="text-lg font-semibold">{formatNumber(totals.views)}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Clicks</p>
                <p className="text-lg font-semibold">{formatNumber(totals.clicks)}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Orders</p>
                <p className="text-lg font-semibold">{formatNumber(totals.orders)}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="text-lg">
            Pre-orders ({formatNumber(totals.orders)})
          </CardTitle>
          <CardDescription>
            Phone and address are private and visible only to you.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-4 sm:px-6">
          {orders.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No pre-orders yet. Share the pre-order page to start collecting them.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-muted-foreground">
                    <th className="py-2 pr-4 font-medium">Name</th>
                    <th className="py-2 pr-4 font-medium">Phone</th>
                    <th className="py-2 pr-4 font-medium">Wilaya</th>
                    <th className="py-2 pr-4 font-medium">Address</th>
                    <th className="py-2 pr-4 font-medium">Placed</th>
                    <th className="py-2 font-medium">Type</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id} className="border-b border-border last:border-0">
                      <td className="py-3 pr-4">{order.name}</td>
                      <td className="py-3 pr-4">{order.phone}</td>
                      <td className="py-3 pr-4">{order.wilaya}</td>
                      <td className="py-3 pr-4">{order.address}</td>
                      <td className="py-3 pr-4">{formatDateTime(order.createdAt)}</td>
                      <td className="py-3">
                        {order.isDemo ? (
                          <Badge variant="outline">Demo</Badge>
                        ) : (
                          <Badge variant="secondary">Live</Badge>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </PageShell>
  );
}
