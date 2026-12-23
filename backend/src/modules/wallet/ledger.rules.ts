export const MIN_WITHDRAWAL_INR = 500;

export interface LedgerLine {
  type: "CREDIT" | "DEBIT";
  amountPaise: number;
  status: "PENDING" | "COMPLETED" | "FAILED" | "REVERSED";
}

export function walletBalances(lines: LedgerLine[]): { available: number; pending: number; totalEarned: number; withdrawn: number } {
  let availablePaise = 0;
  let pendingPaise = 0;
  let earnedPaise = 0;
  let withdrawnPaise = 0;
  for (const line of lines) {
    if (line.status === "FAILED" || line.status === "REVERSED") continue;
    if (line.type === "CREDIT" && line.status === "PENDING") pendingPaise += line.amountPaise;
    if (line.type === "CREDIT" && line.status === "COMPLETED") {
      availablePaise += line.amountPaise;
      earnedPaise += line.amountPaise;
    }
    if (line.type === "DEBIT" && (line.status === "COMPLETED" || line.status === "PENDING")) {
      availablePaise -= line.amountPaise;
      if (line.status === "COMPLETED") withdrawnPaise += line.amountPaise;
    }
  }
  return {
    available: availablePaise / 100,
    pending: pendingPaise / 100,
    totalEarned: earnedPaise / 100,
    withdrawn: withdrawnPaise / 100,
  };
}

export function withdrawalProblem(amountInr: number, availableInr: number): string | null {
  if (!Number.isFinite(amountInr) || amountInr <= 0) return "Enter an amount";
  if (amountInr < MIN_WITHDRAWAL_INR) return `Minimum withdrawal is ₹${MIN_WITHDRAWAL_INR}`;
  if (amountInr > availableInr) return "Amount is more than the available balance.";
  return null;
}

export function canCreditApprovedTask(assignmentStatus: string): boolean {
  return assignmentStatus === "APPROVED" || assignmentStatus === "COMPLETED";
}
