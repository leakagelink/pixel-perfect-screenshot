export type PlanId = "free" | "plus" | "pro" | "premium";

const RANK: Record<PlanId, number> = { free: 0, plus: 1, pro: 2, premium: 3 };

export function hasPlan(current: PlanId, required: PlanId): boolean {
  return RANK[current] >= RANK[required];
}

export function aiDailyLimit(plan: PlanId): number {
  if (plan === "premium") return 200;
  if (plan === "pro") return 80;
  if (plan === "plus") return 30;
  return 8;
}

export function canDistributeCv(plan: PlanId): boolean {
  return hasPlan(plan, "plus");
}
