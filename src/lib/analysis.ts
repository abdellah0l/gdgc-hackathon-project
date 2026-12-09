// The verdict formulas (spec: docs/CONTRACT.md). Pure functions: no database, no AI.
// The AI may only EXPLAIN what these functions return.

export const ANALYSIS = {
  promisingMaxRatio: 0.7, // costPerOrder / margin at or below this = promising
  riskyMaxRatio: 1, // at or below this = risky, above = not worth it
  noOrdersMinClicks: 100, // this many clicks without one order = not worth it
  lowConfidence: { clicks: 100, orders: 5 }, // below either = low
  highConfidence: { clicks: 300, orders: 15 }, // reaching both = high
} as const;

const MAX_DB_INTEGER = 2_147_483_647;

export type Totals = { spend: number; views: number; clicks: number; orders: number };
export type Prices = { baseCost: number; sellingPrice: number };

export function computeStats({ baseCost, sellingPrice }: Prices, totals: Totals) {
  const margin = sellingPrice - baseCost;
  return {
    margin,
    marginPct: margin / sellingPrice,
    clickRate: totals.views > 0 ? totals.clicks / totals.views : 0,
    orderRate: totals.clicks > 0 ? totals.orders / totals.clicks : 0,
    costPerOrder: totals.orders > 0 ? totals.spend / totals.orders : null,
    breakEvenCostPerOrder: margin,
  };
}

export function decideVerdict(margin: number, { spend, clicks, orders }: Omit<Totals, "views">) {
  if (margin <= 0) return "not_worth_it";
  if (orders === 0) return clicks >= ANALYSIS.noOrdersMinClicks ? "not_worth_it" : "risky";
  const ratio = spend / orders / margin;
  if (ratio <= ANALYSIS.promisingMaxRatio) return "promising";
  return ratio <= ANALYSIS.riskyMaxRatio ? "risky" : "not_worth_it";
}

function decideConfidence({ clicks, orders }: Totals) {
  const { lowConfidence: low, highConfidence: high } = ANALYSIS;
  if (clicks < low.clicks || orders < low.orders) return "low";
  return clicks >= high.clicks && orders >= high.orders ? "high" : "medium";
}

export function analyze(product: Prices & { budget: number }, totals: Totals) {
  const { margin, costPerOrder } = computeStats(product, totals);
  const verdict = decideVerdict(margin, totals);

  let unitsToBuy = 0;
  let expectedProfit = 0;
  if (costPerOrder !== null && verdict !== "not_worth_it") {
    const unitsAffordable = Math.floor(product.budget / (product.baseCost + costPerOrder));
    unitsToBuy = verdict === "promising" ? unitsAffordable : Math.floor(unitsAffordable / 2);
    expectedProfit = Math.min(Math.round(unitsToBuy * (margin - costPerOrder)), MAX_DB_INTEGER);
  }

  return { verdict, confidence: decideConfidence(totals), unitsToBuy, expectedProfit, margin, ...totals } as const;
}

export type Analysis = ReturnType<typeof analyze>;
