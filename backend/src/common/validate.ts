import { BadRequestException } from "@nestjs/common";

/** Small input checks for endpoints that accept plain JSON bodies. */
export function text(value: unknown, label: string, { min = 1, max = 200 }: { min?: number; max?: number } = {}): string {
  const result = typeof value === "string" ? value.trim() : "";
  if (result.length < min) throw new BadRequestException(min <= 1 ? `${label} is required` : `${label} needs at least ${min} characters`);
  if (result.length > max) throw new BadRequestException(`${label} can be at most ${max} characters`);
  return result;
}

export const optionalText = (value: unknown, label: string, max = 200): string => text(value, label, { min: 0, max });

export function int(value: unknown, label: string, min: number, max: number): number {
  const result = typeof value === "string" && value.trim() !== "" ? Number(value) : value;
  if (typeof result !== "number" || !Number.isInteger(result) || result < min || result > max) {
    throw new BadRequestException(`${label} must be a whole number between ${min} and ${max}`);
  }
  return result;
}

export function oneOf<T extends string>(value: unknown, allowed: readonly T[], label: string): T {
  if (typeof value !== "string" || !(allowed as readonly string[]).includes(value)) throw new BadRequestException(`${label} is not valid`);
  return value as T;
}

export function list(value: unknown, label: string, { maxItems = 20, max = 60 }: { maxItems?: number; max?: number } = {}): string[] {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value)) throw new BadRequestException(`${label} must be a list`);
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of value) {
    const entry = optionalText(item, label, max);
    if (entry && !seen.has(entry.toLowerCase())) {
      seen.add(entry.toLowerCase());
      result.push(entry);
    }
  }
  if (result.length > maxItems) throw new BadRequestException(`${label} can have at most ${maxItems} items`);
  return result;
}

export function bool(value: unknown, label: string): boolean {
  if (typeof value !== "boolean") throw new BadRequestException(`${label} must be true or false`);
  return value;
}

/** End of the given YYYY-MM-DD day in India. */
export function futureDeadline(value: unknown): Date {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new BadRequestException("Choose a valid deadline");
  const date = new Date(`${value}T23:59:00+05:30`);
  if (Number.isNaN(date.getTime()) || date <= new Date()) throw new BadRequestException("Choose a deadline after today");
  return date;
}

export function webLink(value: unknown, label: string): string {
  const link = optionalText(value, label, 500);
  if (!link) return "";
  try {
    const url = new URL(link);
    if (url.protocol !== "https:" && url.protocol !== "http:") throw new Error("protocol");
    return url.toString();
  } catch {
    throw new BadRequestException(`${label} must be a full web address starting with https://`);
  }
}
