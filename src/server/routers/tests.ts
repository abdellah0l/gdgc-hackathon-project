import { TRPCError } from "@trpc/server";
import { router, protectedProcedure } from "../trpc";
import * as c from "../contract";

// BACKEND (Noah): implement every procedure below. Keep the input and output schemas from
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
    .mutation(() => todo("tests.create")),

  /** The seller's tests, newest first, with productName, imageUrl, spend (sum of daily spend) and the saved verdict (or null). */
  list: protectedProcedure.output(c.testListOutput)
    .query(() => todo("tests.list")),

  /** Everything the test page needs in ONE call. totals = sum(daily) + count(orders). stats computed live
   *  (formulas in docs/CONTRACT.md). daily[].orders = orders counted by date. */
  byId: protectedProcedure.input(c.testIdInput).output(c.testDetailOutput)
    .query(() => todo("tests.byId")),

  /** Text model writes the ad prompt from the photo + description, image-to-video model makes the 9:16 video,
   *  save the MP4 to UploadThing and set videoUrl. Flow: draft -> generating_video -> video_ready (or failed + errorMessage).
   *  MUST return { status: "generating_video" } immediately and finish in the background (it takes minutes). */
  generateVideo: protectedProcedure.input(c.testIdInput).output(c.videoJobOutput)
    .mutation(() => todo("tests.generateVideo")),

  /** Text model writes landingHeadline + landingBody for the pre-order page, saves and returns them. */
  generateLandingCopy: protectedProcedure.input(c.testIdInput).output(c.copyOutput)
    .mutation(() => todo("tests.generateLandingCopy")),

  /** DEMO MODE. Delete old daily rows, demo orders and the verdict, then insert durationDays rows of fake numbers
   *  and demo orders (isDemo = true), set source "simulated", status "finished", startedAt/endedAt.
   *  Refuse with CONFLICT while status is "generating_video". Spec of the scenarios: docs/CONTRACT.md */
  simulate: protectedProcedure.input(c.simulateInput).output(c.simulateOutput)
    .mutation(() => todo("tests.simulate")),

  /** Compute the verdict with the formulas in docs/CONTRACT.md, ask the text model to EXPLAIN it
   *  (it must never change the numbers or the verdict), upsert into `verdicts`, return it.
   *  BAD_REQUEST when there are no views yet. */
  computeVerdict: protectedProcedure.input(c.testIdInput).output(c.verdictSchema)
    .mutation(() => todo("tests.computeVerdict")),

  /** LATER (not needed for the demo): pull real numbers from the Meta Marketing API into test_daily_metrics, set source "meta". */
  syncMeta: protectedProcedure.input(c.testIdInput).output(c.successOutput)
    .mutation(() => todo("tests.syncMeta")),

  /** Delete the product (it cascades to the test, daily metrics, orders and verdict). */
  delete: protectedProcedure.input(c.testIdInput).output(c.successOutput)
    .mutation(() => todo("tests.delete")),
});
