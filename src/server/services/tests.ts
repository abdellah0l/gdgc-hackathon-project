import { TRPCError } from "@trpc/server";
import { and, asc, count, desc, eq, lt, ne, or, sum } from "drizzle-orm";
import { db } from "@/drizzle/db";
import { orders, products, testDailyMetrics, tests } from "@/drizzle/schema";
import type { Totals } from "@/lib/analysis";

/** The test and its product, or NOT_FOUND when it does not exist or belongs to someone else. */
export async function getOwnedTest(testId: string, userId: string) {
  const [row] = await db
    .select({ test: tests, product: products })
    .from(tests)
    .innerJoin(products, eq(products.id, tests.productId))
    .where(and(eq(tests.id, testId), eq(tests.userId, userId)));
  if (!row) throw new TRPCError({ code: "NOT_FOUND", message: "Test not found" });
  return row;
}

const VIDEO_JOB_TIMEOUT_MS = 10 * 60 * 1000;

/** Condition: no video job is running. A job older than the timeout died with its server, so it does not count. */
export const noVideoJob = () =>
  or(ne(tests.status, "generating_video"), lt(tests.updatedAt, new Date(Date.now() - VIDEO_JOB_TIMEOUT_MS)));

/** Totals are never stored: ad numbers are summed per day, orders are counted. */
export async function getTotals(testId: string): Promise<Totals> {
  const [[metrics], [placed]] = await Promise.all([
    db
      .select({
        spend: sum(testDailyMetrics.spend).mapWith(Number),
        views: sum(testDailyMetrics.views).mapWith(Number),
        clicks: sum(testDailyMetrics.clicks).mapWith(Number),
      })
      .from(testDailyMetrics)
      .where(eq(testDailyMetrics.testId, testId)),
    db.select({ orders: count() }).from(orders).where(eq(orders.testId, testId)),
  ]);
  return {
    spend: metrics.spend ?? 0,
    views: metrics.views ?? 0,
    clicks: metrics.clicks ?? 0,
    orders: placed.orders,
  };
}

/** Daily ad numbers with the orders placed on each date (UTC), plus the orders, newest first. */
export async function getDailyAndOrders(testId: string) {
  const [metrics, placed] = await Promise.all([
    db.select().from(testDailyMetrics).where(eq(testDailyMetrics.testId, testId)).orderBy(asc(testDailyMetrics.day)),
    db.select().from(orders).where(eq(orders.testId, testId)).orderBy(desc(orders.createdAt)),
  ]);

  const ordersByDate = new Map<string, number>();
  for (const order of placed) {
    const date = order.createdAt.toISOString().slice(0, 10);
    ordersByDate.set(date, (ordersByDate.get(date) ?? 0) + 1);
  }

  return {
    daily: metrics.map(({ day, date, spend, views, clicks }) => ({
      day, date, spend, views, clicks,
      orders: ordersByDate.get(date) ?? 0,
    })),
    orders: placed,
  };
}
