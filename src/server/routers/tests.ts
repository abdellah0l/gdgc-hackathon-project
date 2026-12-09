import { randomBytes } from "node:crypto";
import { TRPCError } from "@trpc/server";
import { and, desc, eq, sum } from "drizzle-orm";
import { after } from "next/server";
import { db } from "@/drizzle/db";
import { orders, products, testDailyMetrics, tests, verdicts } from "@/drizzle/schema";
import { analyze, computeStats } from "@/lib/analysis";
import { router, protectedProcedure } from "../trpc";
import * as c from "../contract";
import { explainVerdict, writeLandingCopy } from "../services/ai";
import { simulateResults } from "../services/simulation";
import { getDailyAndOrders, getOwnedTest, getTotals, noVideoJob } from "../services/tests";
import { runVideoJob } from "../services/video";

// BACKEND (Noah). Keep the input and output schemas from
// ../contract.ts exactly. Rules for ALL of them: the caller must own the test (compare tests.userId
// with ctx.session.user.id) and a test that is not theirs answers NOT_FOUND, never FORBIDDEN.
// Full spec: docs/CONTRACT.md
const todo = (what: string): never => {
  throw new TRPCError({ code: "NOT_IMPLEMENTED", message: `TODO (Noah): ${what}` });
};

export const testsRouter = router({
  /** Insert the product and its test (status "draft") in one transaction.
   *  landingSlug = random unguessable string (crypto.randomBytes(8).toString("base64url")). */
  create: protectedProcedure.input(c.createTestInput).output(c.createTestOutput)
    .mutation(async ({ ctx, input }) => {
      const { adBudget, ...product } = input;
      const userId = ctx.session.user.id;
      return db.transaction(async (tx) => {
        const [{ productId }] = await tx
          .insert(products)
          .values({ ...product, userId })
          .returning({ productId: products.id });
        const [created] = await tx
          .insert(tests)
          .values({ productId, userId, adBudget, landingSlug: randomBytes(8).toString("base64url") })
          .returning({ testId: tests.id, landingSlug: tests.landingSlug });
        return created;
      });
    }),

  /** The seller's tests, newest first, with productName, imageUrl, spend (sum of daily spend) and the saved verdict (or null). */
  list: protectedProcedure.output(c.testListOutput)
    .query(async ({ ctx }) => {
      const spend = db
        .select({ testId: testDailyMetrics.testId, total: sum(testDailyMetrics.spend).mapWith(Number).as("total") })
        .from(testDailyMetrics)
        .groupBy(testDailyMetrics.testId)
        .as("spend");
      const rows = await db
        .select({ test: tests, productName: products.name, imageUrl: products.imageUrl, spend: spend.total, verdict: verdicts.verdict })
        .from(tests)
        .innerJoin(products, eq(products.id, tests.productId))
        .leftJoin(spend, eq(spend.testId, tests.id))
        .leftJoin(verdicts, eq(verdicts.testId, tests.id))
        .where(eq(tests.userId, ctx.session.user.id))
        .orderBy(desc(tests.createdAt));
      return rows.map(({ test, productName, imageUrl, spend, verdict }) => ({
        id: test.id,
        status: test.status,
        source: test.source,
        adBudget: test.adBudget,
        spend: spend ?? 0,
        createdAt: test.createdAt.toISOString(),
        productName,
        imageUrl,
        verdict,
      }));
    }),

  /** Everything the test page needs in ONE call. totals = sum(daily) + count(orders). stats computed live
   *  (formulas in docs/CONTRACT.md). daily[].orders = orders counted by date. */
  byId: protectedProcedure.input(c.testIdInput).output(c.testDetailOutput)
    .query(async ({ ctx, input: { testId } }) => {
      const { test, product } = await getOwnedTest(testId, ctx.session.user.id);
      const [totals, { daily, orders: placed }, [verdict]] = await Promise.all([
        getTotals(testId),
        getDailyAndOrders(testId),
        db.select().from(verdicts).where(eq(verdicts.testId, testId)),
      ]);
      return {
        isDemoData: test.source === "simulated",
        test: {
          ...test,
          startedAt: test.startedAt?.toISOString() ?? null,
          endedAt: test.endedAt?.toISOString() ?? null,
          createdAt: test.createdAt.toISOString(),
        },
        product,
        totals,
        stats: computeStats(product, totals),
        daily,
        orders: placed.map((order) => ({ ...order, createdAt: order.createdAt.toISOString() })),
        verdict: verdict ? { ...verdict, computedAt: verdict.computedAt.toISOString() } : null,
      };
    }),

  /** Text model writes the ad prompt from the photo + description, image-to-video model makes the 9:16 video,
   *  save the MP4 to UploadThing and set videoUrl. Flow: draft -> generating_video -> video_ready (or failed + errorMessage).
   *  MUST return { status: "generating_video" } immediately and finish in the background (it takes minutes). */
  generateVideo: protectedProcedure.input(c.testIdInput).output(c.videoJobOutput)
    .mutation(async ({ ctx, input: { testId } }) => {
      const owned = await getOwnedTest(testId, ctx.session.user.id);
      const started = await db
        .update(tests)
        .set({ status: "generating_video", errorMessage: null })
        .where(and(eq(tests.id, testId), noVideoJob()))
        .returning({ id: tests.id });
      if (started.length === 0) {
        throw new TRPCError({ code: "CONFLICT", message: "The video is already being generated" });
      }
      after(() => runVideoJob(owned));
      return { status: "generating_video" as const };
    }),

  /** Text model writes landingHeadline + landingBody for the pre-order page, saves and returns them. */
  generateLandingCopy: protectedProcedure.input(c.testIdInput).output(c.copyOutput)
    .mutation(async ({ ctx, input: { testId } }) => {
      const { product } = await getOwnedTest(testId, ctx.session.user.id);
      const copy = await writeLandingCopy(product).catch((error) => {
        console.error("Landing copy failed", { testId, error });
        throw new TRPCError({ code: "BAD_GATEWAY", message: "The text could not be generated. Please try again." });
      });
      await db.update(tests).set(copy).where(eq(tests.id, testId));
      return copy;
    }),

  /** DEMO MODE. Delete old daily rows, demo orders and the verdict, then insert durationDays rows of fake numbers
   *  and demo orders (isDemo = true), set source "simulated", status "finished", startedAt/endedAt.
   *  Refuse with CONFLICT while status is "generating_video". Spec of the scenarios: docs/CONTRACT.md */
  simulate: protectedProcedure.input(c.simulateInput).output(c.simulateOutput)
    .mutation(async ({ ctx, input: { testId, scenario } }) => {
      const { test, product } = await getOwnedTest(testId, ctx.session.user.id);
      const results = simulateResults({
        testId,
        scenario,
        adBudget: test.adBudget,
        durationDays: test.durationDays,
        margin: product.sellingPrice - product.baseCost,
        now: new Date(),
      });
      await db.transaction(async (tx) => {
        // First, so it locks the row: two clicks in a row cannot mix their data.
        const updated = await tx
          .update(tests)
          .set({
            source: "simulated",
            status: "finished",
            errorMessage: null,
            startedAt: results.startedAt,
            endedAt: results.endedAt,
          })
          .where(and(eq(tests.id, testId), noVideoJob()))
          .returning({ id: tests.id });
        if (updated.length === 0) {
          throw new TRPCError({ code: "CONFLICT", message: "Wait until the video is ready" });
        }

        await tx.delete(testDailyMetrics).where(eq(testDailyMetrics.testId, testId));
        await tx.delete(orders).where(and(eq(orders.testId, testId), eq(orders.isDemo, true)));
        await tx.delete(verdicts).where(eq(verdicts.testId, testId));

        await tx.insert(testDailyMetrics).values(results.daily.map((day) => ({ ...day, testId })));
        for (let i = 0; i < results.orders.length; i += 1000) {
          await tx.insert(orders).values(results.orders.slice(i, i + 1000).map((order) => ({ ...order, testId })));
        }
      });
      return { status: "finished" as const };
    }),

  /** Compute the verdict with the formulas in docs/CONTRACT.md, ask the text model to EXPLAIN it
   *  (it must never change the numbers or the verdict), upsert into `verdicts`, return it.
   *  BAD_REQUEST when there are no views yet. */
  computeVerdict: protectedProcedure.input(c.testIdInput).output(c.verdictSchema)
    .mutation(async ({ ctx, input: { testId } }) => {
      const { product } = await getOwnedTest(testId, ctx.session.user.id);
      const computedAt = new Date(); // before reading, so an order placed meanwhile marks the verdict as stale
      const totals = await getTotals(testId);
      if (totals.views === 0) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "This test has no results yet" });
      }
      const analysis = analyze(product, totals);
      const verdict = { ...analysis, explanation: await explainVerdict(product.name, analysis), computedAt };
      await db
        .insert(verdicts)
        .values({ testId, ...verdict })
        .onConflictDoUpdate({ target: verdicts.testId, set: verdict });
      return { ...verdict, computedAt: computedAt.toISOString() };
    }),

  /** LATER (not needed for the demo): pull real numbers from the Meta Marketing API into test_daily_metrics, set source "meta". */
  syncMeta: protectedProcedure.input(c.testIdInput).output(c.successOutput)
    .mutation(() => todo("tests.syncMeta")),

  /** Delete the product (it cascades to the test, daily metrics, orders and verdict). */
  delete: protectedProcedure.input(c.testIdInput).output(c.successOutput)
    .mutation(async ({ ctx, input: { testId } }) => {
      const { product } = await getOwnedTest(testId, ctx.session.user.id);
      await db.delete(products).where(eq(products.id, product.id));
      return { success: true as const };
    }),
});
