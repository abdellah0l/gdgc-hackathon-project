import type { ReactNode } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Calculator,
  CheckCircle2,
  ClipboardList,
  Gauge,
  MinusCircle,
  PackageSearch,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingDown,
  TrendingUp,
  Wand2,
  Watch,
  type LucideIcon,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DemoBadge } from "@/components/dashboard/DemoBadge";
import { VerdictBadge } from "@/components/dashboard/VerdictBadge";
import { formatDZD, formatNumber } from "@/components/format";

const STEPS: { icon: LucideIcon; title: string; body: string }[] = [
  {
    icon: PackageSearch,
    title: "Describe the product",
    body: "Name, photo, unit cost, selling price and the budget you can spend on ads.",
  },
  {
    icon: Wand2,
    title: "We build the test",
    body: "ProCom writes the ad copy and a pre-order page for the product, ready to share.",
  },
  {
    icon: ClipboardList,
    title: "Collect pre-orders",
    body: "Buyers reserve one unit. No payment is taken, so nobody pays for an untested product.",
  },
  {
    icon: Gauge,
    title: "Read the verdict",
    body: "Promising, risky or not worth it, with the units to order and the profit to expect.",
  },
];

const CALCULATIONS: { icon: LucideIcon; title: string; body: string }[] = [
  {
    icon: Calculator,
    title: "Margin",
    body: "Selling price minus your cost for one unit. This is what each sale can earn.",
  },
  {
    icon: Target,
    title: "Cost per order",
    body: "What you spent on ads divided by the pre-orders you received.",
  },
  {
    icon: ShieldCheck,
    title: "Break-even",
    body: "The cost per order must stay below the margin, or the ads eat the profit.",
  },
  {
    icon: Activity,
    title: "Confidence",
    body: "Low, medium or high, based on how many clicks and orders the test collected.",
  },
];

const VERDICTS: {
  icon: LucideIcon;
  title: string;
  body: string;
  action: string;
}[] = [
  {
    icon: TrendingUp,
    title: "Promising",
    body: "Cost per order sits well below your margin. The demand is real and the numbers work.",
    action: "Order the stock your budget allows",
  },
  {
    icon: MinusCircle,
    title: "Risky",
    body: "The test is close to break-even. It can work, but a small mistake turns it into a loss.",
    action: "Start with half the units and watch it",
  },
  {
    icon: TrendingDown,
    title: "Not worth it",
    body: "Ad cost eats the margin. Buying stock now would lose money on every sale.",
    action: "Change the price, the ad or the product",
  },
];

const EXAMPLE_ROWS = [
  { label: "Selling price", value: formatDZD(4500) },
  { label: "Unit cost", value: formatDZD(3000) },
  { label: "Margin", value: formatDZD(1500) },
  { label: "Ad spend", value: formatDZD(6000) },
  { label: "Pre-orders", value: formatNumber(10) },
  { label: "Cost per order", value: formatDZD(600) },
];

function Container({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 md:px-6">{children}</div>
  );
}

function HeroPreview() {
  return (
    <Card className="gap-0 overflow-hidden py-0">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border p-4 sm:p-6">
        <div className="flex items-center gap-3">
          <div className="flex size-12 items-center justify-center rounded-md bg-muted">
            <Watch aria-hidden className="size-5" />
          </div>
          <div>
            <p className="text-lg font-semibold">Smart watch</p>
            <p className="text-sm text-muted-foreground">
              3-day test · {formatDZD(6000)} ad budget
            </p>
          </div>
        </div>
        <DemoBadge />
      </div>

      <dl className="grid grid-cols-3 gap-4 border-b border-border p-4 sm:p-6">
        <div>
          <dt className="text-sm text-muted-foreground">Margin</dt>
          <dd className="text-base font-semibold">{formatDZD(1500)}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted-foreground">Cost / order</dt>
          <dd className="text-base font-semibold">{formatDZD(600)}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted-foreground">Break-even</dt>
          <dd className="text-base font-semibold">{formatDZD(1500)}</dd>
        </div>
      </dl>

      <div className="space-y-4 p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-muted-foreground">Verdict</p>
          <VerdictBadge verdict="promising" />
        </div>
        <div>
          <p className="text-2xl font-semibold">Buy {formatNumber(27)} units</p>
          <p className="text-base text-muted-foreground">
            Expected profit {formatDZD(24300)}
          </p>
        </div>

        <div aria-hidden className="flex items-end gap-2 pt-2">
          {[
            { height: "h-8", label: "Day 1" },
            { height: "h-12", label: "Day 2" },
            { height: "h-16", label: "Day 3" },
          ].map((bar) => (
            <div key={bar.label} className="flex-1 space-y-2">
              <div className={`${bar.height} w-full rounded-md bg-primary/70`} />
              <p className="text-center text-sm text-muted-foreground">
                {bar.label}
              </p>
            </div>
          ))}
        </div>
        <p className="text-sm text-muted-foreground">
          Pre-orders collected per test day.
        </p>
      </div>
    </Card>
  );
}

export function HomeLanding() {
  return (
    <main className="dark min-h-screen bg-background text-foreground">
      <section className="border-b border-border">
        <Container>
          <div className="grid gap-12 py-12 md:py-16 lg:grid-cols-2 lg:items-center">
            <div className="space-y-6">
              <Badge variant="outline">
                <Sparkles aria-hidden />
                Pre-order demand testing
              </Badge>
              <h1 className="max-w-2xl text-4xl font-bold">
                Know what sells before you buy the stock
              </h1>
              <p className="max-w-prose text-lg text-muted-foreground">
                ProCom turns one product into an ad test and a pre-order page, then
                gives you a plain buy, risky or not-worth-it verdict, with the units
                to order and the profit to expect.
              </p>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Button size="lg" asChild>
                  <Link href="/auth?next=new-test">
                    Create your first test
                    <ArrowRight aria-hidden />
                  </Link>
                </Button>
                <Button variant="outline" size="lg" asChild>
                  <Link href="/auth">Open the dashboard</Link>
                </Button>
              </div>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                  <CheckCircle2 aria-hidden className="size-4" />
                  Demo data is always labelled
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 aria-hidden className="size-4" />
                  Every price and budget is in DZD
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 aria-hidden className="size-4" />
                  Pre-orders take no payment
                </li>
              </ul>
            </div>

            <HeroPreview />
          </div>
        </Container>
      </section>

      <section className="border-b border-border">
        <Container>
          <div className="space-y-2 py-12 md:py-16">
            <h2 className="text-2xl font-semibold">
              From one product to a decision
            </h2>
            <p className="max-w-prose text-base text-muted-foreground">
              No spreadsheets and no guessing. Four short steps take you from an idea
              to a number you can act on.
            </p>
          </div>

          <ol className="grid gap-6 pb-12 md:grid-cols-2 md:pb-16 lg:grid-cols-4">
            {STEPS.map((step, index) => {
              const Icon = step.icon;
              return (
                <li key={step.title}>
                  <Card className="h-full gap-4">
                    <CardContent className="space-y-3 px-4 sm:px-6">
                      <div className="flex items-center justify-between">
                        <div className="flex size-12 items-center justify-center rounded-md bg-muted">
                          <Icon aria-hidden className="size-5" />
                        </div>
                        <span className="text-sm font-medium text-muted-foreground">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                      </div>
                      <h3 className="text-lg font-semibold">{step.title}</h3>
                      <p className="text-base text-muted-foreground">{step.body}</p>
                    </CardContent>
                  </Card>
                </li>
              );
            })}
          </ol>
        </Container>
      </section>

      <section className="border-b border-border">
        <Container>
          <div className="grid gap-8 py-12 md:py-16 lg:grid-cols-2 lg:items-center">
            <div className="space-y-4">
              <h2 className="text-2xl font-semibold">
                The verdict comes from your numbers, not a hunch
              </h2>
              <p className="max-w-prose text-base text-muted-foreground">
                ProCom measures spend, clicks and pre-orders, then compares the cost
                of getting one order with the margin you make on one unit. You can
                check every value behind the decision.
              </p>
              <ul className="space-y-4">
                {CALCULATIONS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.title} className="flex gap-3">
                      <div className="flex size-12 shrink-0 items-center justify-center rounded-md bg-muted">
                        <Icon aria-hidden className="size-5" />
                      </div>
                      <div>
                        <h3 className="text-base font-medium">{item.title}</h3>
                        <p className="text-base text-muted-foreground">{item.body}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            <Card className="gap-0 overflow-hidden py-0">
              <CardHeader className="border-b border-border px-4 py-4 sm:px-6">
                <p className="text-sm text-muted-foreground">Example test</p>
                <CardTitle className="text-lg">Smart watch · 3 days</CardTitle>
              </CardHeader>
              <dl className="divide-y divide-border">
                {EXAMPLE_ROWS.map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6"
                  >
                    <dt className="text-sm text-muted-foreground">{row.label}</dt>
                    <dd className="text-base font-medium">{row.value}</dd>
                  </div>
                ))}
              </dl>
              <div className="border-t border-border bg-muted p-4 sm:p-6">
                <p className="text-sm text-muted-foreground">
                  Cost per order vs margin
                </p>
                <p className="mt-1 flex flex-wrap items-center gap-2 text-base font-medium">
                  600 DZD is 40% of {formatDZD(1500)}
                  <VerdictBadge verdict="promising" />
                </p>
              </div>
            </Card>
          </div>
        </Container>
      </section>

      <section className="border-b border-border">
        <Container>
          <div className="space-y-2 py-12 md:py-16">
            <h2 className="text-2xl font-semibold">Three verdicts, one next move</h2>
            <p className="max-w-prose text-base text-muted-foreground">
              Every test ends with a decision you can explain to your team, not a
              dashboard full of numbers.
            </p>
          </div>

          <div className="grid gap-6 pb-12 md:grid-cols-3 md:pb-16">
            {VERDICTS.map((verdict) => {
              const Icon = verdict.icon;
              return (
                <Card key={verdict.title} className="h-full gap-4">
                  <CardHeader className="space-y-3 px-4 sm:px-6">
                    <div className="flex size-12 items-center justify-center rounded-md bg-muted">
                      <Icon aria-hidden className="size-5" />
                    </div>
                    <CardTitle className="text-lg">{verdict.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 px-4 sm:px-6">
                    <p className="text-base text-muted-foreground">{verdict.body}</p>
                    <p className="text-sm font-medium">{verdict.action}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </Container>
      </section>

      <section>
        <Container>
          <div className="py-12 md:py-16">
            <Card className="px-4 py-8 sm:px-6">
              <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
                <div className="space-y-2">
                  <h2 className="text-2xl font-semibold">
                    Test your next product this week
                  </h2>
                  <p className="max-w-prose text-base text-muted-foreground">
                    Create a test, run the demo simulation and get a verdict in
                    minutes. No card, no payment and no stock at risk.
                  </p>
                </div>
                <Button variant="secondary" size="lg" asChild>
                  <Link href="/auth?next=new-test">
                    Create a test
                    <ArrowRight aria-hidden />
                  </Link>
                </Button>
              </div>
            </Card>
          </div>
        </Container>
      </section>

      <footer className="border-t border-border">
        <Container>
          <div className="flex flex-col gap-4 py-8 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">
              ProCom — pre-order demand testing for e-commerce sellers.
            </p>
            <nav className="flex gap-4 text-sm">
              <Link
                href="/auth"
                className="rounded-md text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Dashboard
              </Link>
              <Link
                href="/auth?next=new-test"
                className="rounded-md text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                New test
              </Link>
            </nav>
          </div>
        </Container>
      </footer>
    </main>
  );
}
