import type { AdminAction } from "./account";

export type AdminCell = string | number;
export type AdminRow = Record<string, AdminCell> & { id: string };

export interface AdminColumn {
  key: string;
  label: string;
  kind?: "text" | "status" | "inr" | "date";
  /** Shown only in the detail drawer. */
  detailOnly?: boolean;
}

export interface AdminDataset {
  section: string;
  title: string;
  description: string;
  columns: AdminColumn[];
  /** Column keys offered as dropdown filters. */
  filterKeys: string[];
  rows: AdminRow[];
  actions?: AdminAction[];
}

export interface AdminMetric {
  label: string;
  value: number;
  format: "number" | "inr";
  change: string;
}
