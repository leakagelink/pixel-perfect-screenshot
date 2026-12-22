import type { ID } from "./common";

export type PlanId = "free" | "plus" | "pro" | "premium";

export interface Plan {
  id: PlanId;
  name: string;
  /** Price in INR. Configurable — see src/constants/plans.ts and the admin plan editor. */
  price: number;
  days: number;
  tagline: string;
  includes: string | null;
  features: string[];
  adFree: boolean;
  highlighted: boolean;
}

export interface Invoice {
  id: ID;
  plan: string;
  amount: number;
  date: string;
  status: "Paid" | "Refunded" | "Failed";
  method: string;
}

export interface Subscription {
  planId: PlanId;
  startedOn: string | null;
  expiresOn: string | null;
  autoRenew: boolean;
}

export interface WalletSummary {
  available: number;
  pending: number;
  totalEarned: number;
  withdrawn: number;
}

export interface Transaction {
  id: ID;
  title: string;
  source: string;
  type: "credit" | "debit";
  amount: number;
  date: string;
  status: "Completed" | "Pending" | "Failed";
}

export interface Payout {
  id: ID;
  amount: number;
  requestedOn: string;
  method: string;
  status: "Requested" | "Processing" | "Paid" | "Rejected";
}
