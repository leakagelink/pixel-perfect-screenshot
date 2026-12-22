import { DEMO_TODAY } from "@/constants/brand";
import { env } from "@/config/env";

/** Deterministic pick: the same index always returns the same item. */
export const pick = <T,>(items: readonly T[], index: number): T => items[index % items.length] as T;

export const addDays = (days: number, from: string = DEMO_TODAY): string =>
  new Date(Date.parse(`${from}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);

/** Resolves with a copy after a short delay, like a network call would. */
export const respond = <T,>(value: T): Promise<T> =>
  new Promise((resolve) => setTimeout(() => resolve(structuredClone(value)), env.mockLatencyMs));

let sequence = 1000;
export const nextId = (prefix: string): string => `${prefix}-${++sequence}`;
