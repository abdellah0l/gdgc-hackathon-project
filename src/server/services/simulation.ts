import { createHash } from "node:crypto";
import type { z } from "zod";
import { decideVerdict } from "@/lib/analysis";
import type { scenario } from "../contract";

// Fake ad results for the demo (spec: docs/CONTRACT.md). Seeded, so the same test and scenario repeat.
export type Scenario = z.infer<typeof scenario>;

const CPM = 300; // DZD per 1000 views
const CLICK_RATE = 0.015;
const NOISE = 0.15;
const MAX_ORDERS = 5000; // keeps extreme budgets from flooding the table
const DAY_MS = 24 * 60 * 60 * 1000;

const SCENARIOS = {
  promising: { targetRatio: 0.4, verdict: "promising" },
  risky: { targetRatio: 0.85, verdict: "risky" },
  weak: { targetRatio: 1.8, verdict: "not_worth_it" },
} as const;

const NAMES = [
  "Yacine Benali", "Amina Kaci", "Karim Haddad", "Sara Meziane", "Walid Cherif",
  "Nadia Boudiaf", "Riad Belkacem", "Lina Mansouri", "Sofiane Amrani", "Imene Ferhat",
];
const WILAYAS = ["Alger", "Oran", "Constantine", "Batna", "Setif", "Blida", "Annaba", "Tlemcen", "Bejaia", "Biskra"];

/** mulberry32: a small seeded random generator returning numbers in [0, 1). */
function seededRandom(seed: string) {
  let state = createHash("sha256").update(seed).digest().readUInt32LE(0);
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}

/** Splits a whole number in proportion to the weights. The last part takes the remainder. */
function split(total: number, weights: number[]) {
  const sum = weights.reduce((a, b) => a + b, 0);
  let left = total;
  return weights.map((weight, i) => {
    const part = i === weights.length - 1 ? left : Math.min(left, Math.round((total * weight) / (sum || 1)));
    left -= part;
    return part;
  });
}

/** The order count nearest to the target ratio that really gives the scenario's verdict.
 *  Orders are whole numbers, so with a tiny ad budget no count may fit: then the nearest one is used. */
function pickOrderCount(chosen: Scenario, margin: number, spend: number, clicks: number) {
  if (margin <= 0) return 0; // selling at a loss is never worth it, whatever the orders
  const { targetRatio, verdict } = SCENARIOS[chosen];
  const max = Math.min(clicks, MAX_ORDERS);
  const target = Math.min(Math.round(spend / (margin * targetRatio)), max);
  for (let distance = 0; distance <= max; distance++) {
    for (const orders of [target + distance, target - distance]) {
      if (orders >= 0 && orders <= max && decideVerdict(margin, { spend, clicks, orders }) === verdict) return orders;
    }
  }
  return target;
}

export function simulateResults(input: {
  testId: string;
  scenario: Scenario;
  adBudget: number;
  durationDays: number;
  margin: number;
  now: Date;
}) {
  const { testId, scenario: chosen, adBudget, durationDays, margin, now } = input;
  const random = seededRandom(`${testId}:${chosen}`);
  const today = Date.parse(now.toISOString().slice(0, 10));

  // The last day is today, so the demo always looks fresh.
  const spendPerDay = split(adBudget, Array.from({ length: durationDays }, () => 0.7 + random() * 0.6));
  const daily = spendPerDay.map((spend, i) => {
    const views = Math.round((spend / CPM) * 1000);
    const clicks = Math.round(views * CLICK_RATE * (1 - NOISE + random() * 2 * NOISE));
    const start = today - (durationDays - 1 - i) * DAY_MS;
    return { day: i + 1, date: new Date(start).toISOString().slice(0, 10), start, spend, views, clicks };
  });

  const totalClicks = daily.reduce((total, d) => total + d.clicks, 0);
  const orderCount = pickOrderCount(chosen, margin, adBudget, totalClicks);
  const ordersPerDay = split(orderCount, daily.map((d) => d.clicks));
  const pick = (list: string[]) => list[Math.floor(random() * list.length)];

  const orders = daily.flatMap(({ start }, i) =>
    Array.from({ length: ordersPerDay[i] }, () => ({
      name: pick(NAMES),
      phone: `0555${String(Math.floor(random() * 100)).padStart(2, "0")}0000`, // obviously fake
      wilaya: pick(WILAYAS),
      address: "Demo address",
      isDemo: true,
      // never in the future, even for today's orders
      createdAt: new Date(start + random() * (Math.min(start + DAY_MS, now.getTime()) - start)),
    })),
  );

  return {
    daily: daily.map(({ day, date, spend, views, clicks }) => ({ day, date, spend, views, clicks })),
    orders,
    startedAt: new Date(now.getTime() - durationDays * DAY_MS),
    endedAt: now,
  };
}
