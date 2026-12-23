/**
 * Central environment configuration.
 * The real backend is built separately; set VITE_API_BASE_URL and VITE_USE_MOCKS=false to switch.
 */
const rawBase = import.meta.env["VITE_API_BASE_URL"] as string | undefined;
const rawMocks = import.meta.env["VITE_USE_MOCKS"] as string | undefined;
const rawTestAds = import.meta.env["VITE_ADMOB_USE_TEST_ADS"] as string | undefined;

export const env = {
  /** Placeholder until the backend hostname is final. */
  apiBaseUrl: rawBase ?? "http://localhost:3001/api/v1",
  /** Mock services are used unless explicitly disabled. */
  useMocks: rawMocks !== "false",
  /** Artificial latency for mock responses, so loading states are visible. */
  mockLatencyMs: 320,
  /** Keep Google test ad units on unless a production Android build opts out. */
  useTestAds: rawTestAds !== "false",
} as const;
