import { canCreditApprovedTask, walletBalances, withdrawalProblem } from "../src/modules/wallet/ledger.rules";
import { verifyRazorpaySignature } from "../src/modules/payments/payment.rules";
import { aiDailyLimit, canDistributeCv, hasPlan } from "../src/modules/membership/entitlements";
import { matchScore } from "../src/modules/jobs/matching";
import { createHmac } from "crypto";

describe("wallet ledger", () => {
  it("does not treat pending credits as available money", () => {
    const balances = walletBalances([
      { type: "CREDIT", amountPaise: 100000, status: "PENDING" },
      { type: "CREDIT", amountPaise: 50000, status: "COMPLETED" },
    ]);
    expect(balances.available).toBe(500);
    expect(balances.pending).toBe(1000);
  });

  it("rejects withdrawals below the minimum or above available balance", () => {
    expect(withdrawalProblem(200, 1000)).toMatch(/Minimum/);
    expect(withdrawalProblem(800, 500)).toMatch(/available/);
    expect(withdrawalProblem(500, 500)).toBeNull();
  });

  it("credits only approved tasks", () => {
    expect(canCreditApprovedTask("SUBMITTED")).toBe(false);
    expect(canCreditApprovedTask("APPROVED")).toBe(true);
  });
});

describe("payments", () => {
  it("verifies Razorpay signatures and rejects tampering", () => {
    const secret = "test-secret";
    const signature = createHmac("sha256", secret).update("order_1|pay_1").digest("hex");
    expect(verifyRazorpaySignature("order_1", "pay_1", signature, secret)).toBe(true);
    expect(verifyRazorpaySignature("order_1", "pay_2", signature, secret)).toBe(false);
  });
});

describe("membership entitlements", () => {
  it("keeps CV distribution behind paid plans", () => {
    expect(canDistributeCv("free")).toBe(false);
    expect(canDistributeCv("plus")).toBe(true);
    expect(hasPlan("pro", "plus")).toBe(true);
    expect(aiDailyLimit("free")).toBeLessThan(aiDailyLimit("premium"));
  });
});

describe("matching", () => {
  it("scores overlapping skills higher", () => {
    const high = matchScore({ skills: ["Tally"], city: "Indore", expectedSalary: 300000, educationLevel: "Graduate", experienceYears: 1 }, { skills: ["Tally"], city: "Indore", salaryMin: 200000, salaryMax: 400000, education: "Graduate", experienceMin: 0, experienceMax: 2 });
    const low = matchScore({ skills: ["Tally"], city: "Indore", expectedSalary: 300000, educationLevel: "Graduate", experienceYears: 1 }, { skills: ["Welding"], city: "Pune", salaryMin: 800000, salaryMax: 900000, education: "Graduate", experienceMin: 8, experienceMax: 12 });
    expect(high).toBeGreaterThan(low);
  });
});
