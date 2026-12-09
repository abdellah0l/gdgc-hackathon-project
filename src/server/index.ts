import { router } from "./trpc";
import { testsRouter } from "./routers/tests";
import { landingRouter } from "./routers/landing";
import { ordersRouter } from "./routers/orders";
import { usersRouter } from "./routers/users";
import { aiRouter } from "./routers/ai";

// main application router combining all individual routers
export const appRouter = router({
  tests: testsRouter, // seller dashboard (protected)
  landing: landingRouter, // public landing page data
  orders: ordersRouter, // public order form
  users: usersRouter,
  ai: aiRouter, // example router from the template: Noah replaces it with the real AI calls
});

// export the type definition of the app router
export type AppRouter = typeof appRouter;
