/**
 * The single import point for data access. UI code imports `services` from here and never
 * imports `./mock` directly. To connect the real backend: implement modules in
 * `./api/http-services.ts` and set VITE_USE_MOCKS=false.
 */
import { env } from "@/config/env";
import type { Services } from "./api/contracts";
import { httpServices } from "./api/http-services";
import { withListingPolicy } from "./listing-guard";
import { mockServices } from "./mock";

export const services: Services = withListingPolicy(
  env.useMocks ? mockServices : httpServices,
);
export { BackendNotConnectedError } from "./api/contracts";
export type { Services } from "./api/contracts";
