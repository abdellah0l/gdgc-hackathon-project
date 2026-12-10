"use client";

import { useState, type ComponentProps, type ReactNode } from "react";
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
import { VerdictLabel } from "@/components/dashboard/VerdictBadge";
import { mockTestDetail } from "@/mocks/fixtures";
import { USE_MOCKS } from "@/mocks/mock-mode";
import { cn } from "@/lib/utils";
import { trpc } from "@/utils/trpc";
import {
  formatDate,
  formatDateTime,
  formatDZD,
  formatNumber,
  formatPercent,
} from "@/components/format";

type Scenario = "promising" | "risky" | "weak";

const CONFIDENCE = { low: "Low", medium: "Medium", high: "High" } as const;

function PageShell({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-4 px-4 py-6 md:px-6">{children}</div>
  );
}

function BackLink() {
  return (
    <Link
      href="/dashboard"
      className="inline-flex min-h-11 items-center gap-2 rounded-md text-sm text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <ArrowLeft aria-hidden className="size-4" />
      Back to products
    </Link>
  );
}

function DetailSkeleton() {
  return (
    <div role="status">
      <span className="sr-only">Loading the test</span>
      <div
        aria-hidden
        className="grid animate-pulse gap-4 motion-reduce:animate-none lg:grid-cols-2"
      >
        <div className="aspect-4/3 rounded-lg bg-card" />
        <div className="h-80 rounded-lg bg-card" />
      </div>
    </div>
  );
}

function Panel({ className, ...props }: ComponentProps<typeof Card>) {
  return (
    <Card
      className={cn("gap-4 rounded-lg border-transparent py-4 shadow-none md:py-6", className)}
      {...props}
    />
  );
}

function Figure({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="text-lg font-semibold">{value}</dd>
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
        <Panel>
          <CardContent className="flex flex-col items-start gap-4 px-4 md:px-6">
            <div className="flex items-center gap-2">
              <AlertTriangle aria-hidden className="text-destructive" />
              <h1 className="text-lg font-semibold">This test could not be loaded</h1>
            </div>
            <p className="text-sm text-muted-foreground">{error.message}</p>
            <Button variant="outline" size="lg" onClick={() => void query.refetch()}>
              Try again
            </Button>
          </CardContent>
        </Panel>
      </PageShell>
    );
  }

  if (!data) {
    return (
      <PageShell>
        <BackLink />
        <Panel>
          <CardContent className="px-4 md:px-6">
            <p className="text-base">This test is not available.</p>
          </CardContent>
        </Panel>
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
  const hasResults = totals.views > 0;

  return (
    <PageShell>
      <BackLink />

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel>
          <CardContent className="space-y-4 px-4 md:px-6">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={test.status} />
              {isDemoData ? <DemoBadge /> : null}
            </div>
            <div className="relative aspect-4/3 w-full overflow-hidden">
              <Image
                src={product.imageUrl}
                alt={product.name}
                fill
                priority
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="object-contain"
              />
            </div>
            <div className="space-y-2">
              <h1 className="text-2xl font-semibold">{product.name}</h1>
              <p className="max-w-prose text-base text-muted-foreground">{product.description}</p>
            </div>
            {test.errorMessage ? (
              <p className="flex items-center gap-2 text-sm text-destructive">
                <TriangleAlert aria-hidden className="size-4 shrink-0" />
                {test.errorMessage}
              </p>
            ) : null}
            <dl className="grid grid-cols-3 gap-4 border-t border-border pt-4">
              <Figure label="Price" value={formatDZD(product.sellingPrice)} />
              <Figure label="Unit cost" value={formatDZD(product.baseCost)} />
              <Figure label="Margin" value={formatDZD(stats.margin)} />
            </dl>
          </CardContent>
        </Panel>

        <div className="flex flex-col gap-4">
          <Panel className="flex-1">
            <CardHeader className="px-4 md:px-6">
              <h2 className="text-sm text-muted-foreground uppercase">Verdict</h2>
            </CardHeader>
            <CardContent className="space-y-4 px-4 md:px-6">
              {verdict ? (
                <>
                  <VerdictLabel
                    verdict={verdict.verdict}
                    className="text-2xl font-semibold [&_svg]:size-6"
                  />
                  <dl className="grid grid-cols-3 gap-4">
                    <Figure label="Units to buy" value={formatNumber(verdict.unitsToBuy)} />
                    <Figure label="Expected profit" value={formatDZD(verdict.expectedProfit)} />
                    <Figure label="Confidence" value={CONFIDENCE[verdict.confidence]} />
                  </dl>
                  <p className="max-w-prose text-base">{verdict.explanation}</p>
                  {isStale ? (
                    <p className="flex items-start gap-2 rounded-md bg-muted p-3 text-sm">
                      <AlertTriangle aria-hidden className="mt-0.5 size-4 shrink-0 text-chart-4" />
                      New pre-orders arrived after this verdict. Recompute it before deciding.
                    </p>
                  ) : null}
                  <p className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock aria-hidden className="size-4" />
                    Computed {formatDateTime(verdict.computedAt)}
                  </p>
                </>
              ) : (
                <>
                  <p className="text-2xl font-semibold">No verdict yet</p>
                  <p className="max-w-prose text-base text-muted-foreground">
                    {hasResults
                      ? "This test has results. Compute the verdict to get the units to buy and the expected profit."
                      : "Run a simulation first, then compute the verdict to get the units to buy and the expected profit."}
                  </p>
                </>
              )}
              <Button
                variant={hasResults && (isStale || !verdict) ? "default" : "outline"}
                size="lg"
                className="min-h-11 w-full"
                onClick={handleCompute}
                disabled={busy || !hasResults}
              >
                <RefreshCw
                  aria-hidden
                  className={cn(compute.isPending && "animate-spin motion-reduce:animate-none")}
                />
                {compute.isPending
                  ? "Computing verdict..."
                  : verdict
                    ? "Recompute verdict"
                    : "Compute verdict"}
              </Button>
            </CardContent>
          </Panel>

          <Panel>
            <CardHeader className="px-4 md:px-6">
              <h2 className="text-lg font-semibold">Run the test</h2>
              <CardDescription>
                A simulation replaces the demo results. It is always labelled as demo data.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 px-4 md:px-6">
              <div className="space-y-2">
                <Label htmlFor="scenario">Simulation scenario</Label>
                <Select value={scenario} onValueChange={(value) => setScenario(value as Scenario)}>
                  <SelectTrigger id="scenario" className="min-h-11 w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="promising">Promising</SelectItem>
                    <SelectItem value="risky">Risky</SelectItem>
                    <SelectItem value="weak">Weak</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Button
                  variant={hasResults ? "outline" : "default"}
                  size="lg"
                  className="min-h-11"
                  onClick={handleSimulate}
                  disabled={busy || test.status === "generating_video"}
                >
                  {simulate.isPending ? (
                    <Loader2 aria-hidden className="animate-spin motion-reduce:animate-none" />
                  ) : (
                    <Sparkles aria-hidden />
                  )}
                  {simulate.isPending ? "Running..." : "Run simulation"}
                </Button>
                <Button variant="outline" size="lg" className="min-h-11" asChild>
                  <Link href={`/p/${test.landingSlug}`} target="_blank" rel="noreferrer">
                    <ExternalLink aria-hidden />
                    Pre-order page
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Panel>
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard
          label="Ad spend"
          value={formatDZD(totals.spend)}
          hint={`of ${formatDZD(test.adBudget)}`}
        />
        <StatCard label="Views" value={formatNumber(totals.views)} />
        <StatCard label="Clicks" value={formatNumber(totals.clicks)} />
        <StatCard label="Pre-orders" value={formatNumber(totals.orders)} />
        <StatCard
          label="Cost per order"
          value={stats.costPerOrder === null ? "—" : formatDZD(stats.costPerOrder)}
          hint={`Break-even ${formatDZD(stats.breakEvenCostPerOrder)}`}
        />
        <StatCard label="Click rate" value={formatPercent(stats.clickRate)} hint="Clicks / views" />
        <StatCard label="Order rate" value={formatPercent(stats.orderRate)} hint="Orders / clicks" />
        <StatCard
          label="Test window"
          value={`${test.durationDays} days`}
          hint={
            test.startedAt
              ? `${formatDate(test.startedAt)} – ${test.endedAt ? formatDate(test.endedAt) : "now"}`
              : "Not started yet"
          }
        />
      </dl>

      <Panel>
        <CardHeader className="px-4 md:px-6">
          <h2 className="text-lg font-semibold">Clicks and pre-orders per day</h2>
        </CardHeader>
        <CardContent className="px-4 md:px-6">
          <DailyChart daily={daily} />
        </CardContent>
      </Panel>

      <Panel>
        <CardHeader className="px-4 md:px-6">
          <h2 className="text-lg font-semibold">Pre-orders ({formatNumber(totals.orders)})</h2>
          <CardDescription>Phone and address are private and visible only to you.</CardDescription>
        </CardHeader>
        <CardContent className="px-4 md:px-6">
          {orders.length === 0 ? (
            <p className="text-base text-muted-foreground">
              No pre-orders yet. Share the pre-order page to start collecting them.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-max text-left text-sm">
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
      </Panel>
    </PageShell>
  );
}
