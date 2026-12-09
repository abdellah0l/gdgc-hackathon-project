import { TRPCError } from "@trpc/server";
import { and, eq, ne } from "drizzle-orm";
import { db } from "@/drizzle/db";
import { products, tests } from "@/drizzle/schema";
import { router, publicProcedure } from "../trpc";
import * as c from "../contract";

// BACKEND (Noah). PUBLIC: anyone with the link can call it, so it must return NOTHING private.
export const landingRouter = router({
  /** Find the test by landingSlug. NOT_FOUND if it does not exist or its status is "failed".
   *  headline falls back to the product name, body to the product description. */
  bySlug: publicProcedure.input(c.slugInput).output(c.landingOutput)
    .query(async ({ input }) => {
      const [row] = await db
        .select({
          productName: products.name,
          description: products.description,
          headline: tests.landingHeadline,
          body: tests.landingBody,
          imageUrl: products.imageUrl,
          videoUrl: tests.videoUrl,
          sellingPrice: products.sellingPrice,
        })
        .from(tests)
        .innerJoin(products, eq(products.id, tests.productId))
        .where(and(eq(tests.landingSlug, input.slug), ne(tests.status, "failed")));
      if (!row) throw new TRPCError({ code: "NOT_FOUND", message: "Page not found" });

      const { description, ...landing } = row;
      return { ...landing, headline: row.headline ?? row.productName, body: row.body ?? description };
    }),
});
