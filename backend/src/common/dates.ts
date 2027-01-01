const IST_MS = 330 * 60_000;
const shifted = (value: Date | string) => new Date(new Date(value).getTime() + IST_MS).toISOString();

/** Calendar date in India. */
export const isoDate = (value: Date | string | null | undefined): string => (value ? shifted(value).slice(0, 10) : "");
/** Clock time in India, HH:mm. */
export const istTime = (value: Date | string): string => shifted(value).slice(11, 16);
export const fromIst = (date: string, time: string): Date => new Date(`${date}T${time}:00+05:30`);
export const startOfIstDay = (): Date => fromIst(isoDate(new Date()), "00:00");

export const addDays = (from: Date, days: number): Date => new Date(from.getTime() + days * 86_400_000);

/** Last `count` months, oldest first, keyed YYYY-MM. */
export function recentMonths(count = 6): { key: string; label: string }[] {
  const now = new Date(Date.now() + IST_MS);
  return Array.from({ length: count }, (_, i) => {
    const month = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (count - 1 - i), 1));
    return { key: month.toISOString().slice(0, 7), label: month.toLocaleString("en-IN", { month: "short", timeZone: "UTC" }) };
  });
}
