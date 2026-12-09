import { TRPCError } from "@trpc/server";
import { router, publicProcedure } from "../trpc";
import * as c from "../contract";

// BACKEND (Noah). PUBLIC: anyone with the link can call it, so it must return NOTHING private.
export const landingRouter = router({
  /** Find the test by landingSlug. NOT_FOUND if it does not exist or its status is "failed".
   *  headline falls back to the product name, body to the product description. */
  bySlug: publicProcedure.input(c.slugInput).output(c.landingOutput)
    .query((): never => { throw new TRPCError({ code: "NOT_IMPLEMENTED", message: "TODO (Noah): landing.bySlug" }); }),
});
