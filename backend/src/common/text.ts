export const initialsOf = (name: string): string =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "KS";

export const rupeesFromPaise = (paise: number): number => Math.round(paise) / 100;
export const paiseFromRupees = (rupees: number): number => Math.round(rupees * 100);
