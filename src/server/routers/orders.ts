import { TRPCError } from "@trpc/server";
import { router, publicProcedure } from "../trpc";
import * as c from "../contract";

// BACKEND (Noah). PUBLIC.
export const ordersRouter = router({
  /** Pre-order from the landing page (no payment, one unit per order).
   *  - If `website` (honeypot) is filled: return { ok: true } without saving.
   *  - NOT_FOUND if the slug does not exist or the test status is "failed".
   *  - Add Arcjet rate limiting (ctx.arcjet) so one visitor cannot flood the table.
   *  - Insert into `orders` (phone is already normalised by the schema). */
  create: publicProcedure.input(c.createOrderInput).output(c.orderOutput)
    .mutation((): never => { throw new TRPCError({ code: "NOT_IMPLEMENTED", message: "TODO (Noah): orders.create" }); }),
});
