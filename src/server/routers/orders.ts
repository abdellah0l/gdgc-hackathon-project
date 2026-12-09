import { slidingWindow } from "@arcjet/next";
import { TRPCError } from "@trpc/server";
import { and, eq, ne } from "drizzle-orm";
import { db } from "@/drizzle/db";
import { orders, tests } from "@/drizzle/schema";
import { router, publicProcedure } from "../trpc";
import * as c from "../contract";

// Per IP address. Not lower, because mobile operators put many customers behind one address.
const orderLimit = slidingWindow({ mode: "LIVE", interval: "10m", max: 10 });

// BACKEND (Noah). PUBLIC.
export const ordersRouter = router({
  /** Pre-order from the landing page (no payment, one unit per order).
   *  - If `website` (honeypot) is filled: return { ok: true } without saving.
   *  - NOT_FOUND if the slug does not exist or the test status is "failed".
   *  - Rate limited per visitor with Arcjet.
   *  - The phone is already normalised by the schema. */
  create: publicProcedure.input(c.createOrderInput).output(c.orderOutput)
    .mutation(async ({ ctx, input }) => {
      const { slug, website, ...customer } = input;
      if (website) return { ok: true as const };

      // The shared Arcjet rules count by userId. Visitors have no account, so use their address.
      const visitor = ctx.req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
      const decision = await ctx.arcjet.withRule(orderLimit).protect(ctx.req, { userId: `visitor:${visitor}` });
      if (decision.isDenied()) {
        throw decision.reason.isRateLimit()
          ? new TRPCError({ code: "TOO_MANY_REQUESTS", message: "Too many orders. Try again in a few minutes." })
          : new TRPCError({ code: "FORBIDDEN", message: "Order refused" });
      }

      const [test] = await db
        .select({ id: tests.id })
        .from(tests)
        .where(and(eq(tests.landingSlug, slug), ne(tests.status, "failed")));
      if (!test) throw new TRPCError({ code: "NOT_FOUND", message: "Page not found" });

      await db.insert(orders).values({ ...customer, testId: test.id });
      return { ok: true as const };
    }),
});
