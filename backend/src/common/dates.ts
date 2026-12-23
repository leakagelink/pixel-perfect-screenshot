export const isoDate = (value: Date | string | null | undefined): string => {
  if (!value) return "";
  const date = typeof value === "string" ? new Date(value) : value;
  return date.toISOString().slice(0, 10);
};

export const addDays = (from: Date, days: number): Date => new Date(from.getTime() + days * 86_400_000);
