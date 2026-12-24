import { PLAY_PRODUCT_IDS } from "@/constants/plans";
import type { PlanId } from "@/types";

export interface PlayPurchaseResult {
  planId: PlanId;
  productId: string;
  purchaseToken: string;
  orderId: string;
}

interface PlayBillingBridge {
  purchase: (planId: string) => void;
  acknowledge: (purchaseToken: string) => void;
  consume?: (purchaseToken: string) => void;
  restore?: () => void;
}

declare global {
  interface Window {
    NearKaamPlay?: PlayBillingBridge;
    __nearkaamOnPurchase?: (payload: string) => void;
  }
}

export function playProductId(planId: PlanId): string | null {
  if (planId === "plus" || planId === "pro" || planId === "premium") {
    return PLAY_PRODUCT_IDS[planId];
  }
  return null;
}

export function isPlayBillingAvailable(): boolean {
  return typeof window !== "undefined" && typeof window.NearKaamPlay?.purchase === "function";
}

function waitForPlayResult(): Promise<{
  ok?: boolean;
  cancelled?: boolean;
  restore?: boolean;
  message?: string;
  planId?: PlanId;
  productId?: string;
  purchaseToken?: string;
  orderId?: string;
  purchases?: PlayPurchaseResult[];
}> {
  return new Promise((resolve, reject) => {
    const timeout = window.setTimeout(() => {
      delete window.__nearkaamOnPurchase;
      reject(new Error("Google Play did not return a purchase result. Try again."));
    }, 120_000);

    window.__nearkaamOnPurchase = (payload: string) => {
      window.clearTimeout(timeout);
      delete window.__nearkaamOnPurchase;
      try {
        resolve(JSON.parse(payload) as {
          ok?: boolean;
          cancelled?: boolean;
          restore?: boolean;
          message?: string;
          planId?: PlanId;
          productId?: string;
          purchaseToken?: string;
          orderId?: string;
          purchases?: PlayPurchaseResult[];
        });
      } catch {
        reject(new Error("Google Play returned an unreadable purchase result."));
      }
    };
  });
}

export function purchasePlayPlan(planId: PlanId): Promise<PlayPurchaseResult> {
  const productId = playProductId(planId);
  if (!productId) {
    return Promise.reject(new Error("Choose a paid membership plan."));
  }
  if (!isPlayBillingAvailable()) {
    return Promise.reject(
      new Error("Paid memberships are purchased in the NearKaam Android app with Google Play."),
    );
  }

  const pending = waitForPlayResult();
  window.NearKaamPlay?.purchase(planId);
  return pending.then((result) => {
    if (result.cancelled) throw new Error("Purchase cancelled.");
    if (!result.ok || !result.purchaseToken || !result.productId) {
      throw new Error(result.message || "Google Play could not complete this purchase.");
    }
    return {
      planId,
      productId: result.productId,
      purchaseToken: result.purchaseToken,
      orderId: result.orderId ?? "",
    };
  });
}

export function restorePlayPurchases(): Promise<PlayPurchaseResult[]> {
  if (!isPlayBillingAvailable() || typeof window.NearKaamPlay?.restore !== "function") {
    return Promise.reject(
      new Error("Restore is available in the NearKaam Android app."),
    );
  }
  const pending = waitForPlayResult();
  window.NearKaamPlay.restore();
  return pending.then((result) => {
    if (!result.ok || !result.purchases?.length) {
      throw new Error(result.message || "No Google Play membership purchase was found to restore.");
    }
    return result.purchases;
  });
}

export function acknowledgePlayPurchase(purchaseToken: string): void {
  if (typeof window.NearKaamPlay?.consume === "function") {
    window.NearKaamPlay.consume(purchaseToken);
    return;
  }
  window.NearKaamPlay?.acknowledge(purchaseToken);
}
