import type { inferRouterInputs, inferRouterOutputs } from "@trpc/server";
import type { AppRouter } from "@/server";

// Types of every tRPC call, for components. Example: RouterOutputs["tests"]["byId"]
export type RouterInputs = inferRouterInputs<AppRouter>;
export type RouterOutputs = inferRouterOutputs<AppRouter>;

export type TestDetail = RouterOutputs["tests"]["byId"];
export type TestListItem = RouterOutputs["tests"]["list"][number];
export type LandingData = RouterOutputs["landing"]["bySlug"];
