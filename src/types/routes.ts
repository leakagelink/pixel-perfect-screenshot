import type { FileRoutesByTo } from "@/routeTree.gen";

/** Every route without path parameters — safe to use in navigation config. */
export type AppPath = Exclude<keyof FileRoutesByTo, `${string}$${string}`>;
