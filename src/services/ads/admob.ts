import { env } from "@/config/env";
import { ADMOB, ADMOB_TEST_UNITS, type AdFormat } from "@/constants/ads";

const useTestAds = env.useTestAds;

interface NearKaamAdsBridge {
  showBanner?: () => void;
  hideBanner?: () => void;
  showNative?: () => void;
  hideNative?: () => void;
  showInterstitial?: () => void;
  showRewarded?: () => void;
}

declare global {
  interface Window {
    NearKaamAds?: NearKaamAdsBridge;
    __nearkaamOnAd?: (payload: string) => void;
  }
}

export function admobUnitId(format: AdFormat): string {
  return useTestAds ? ADMOB_TEST_UNITS[format] : ADMOB.units[format];
}

export function isNativeAdMobAvailable(): boolean {
  return typeof window !== "undefined" && typeof window.NearKaamAds?.showBanner === "function";
}

function waitForAd(kind: "interstitial" | "rewarded"): Promise<boolean> {
  return new Promise((resolve) => {
    const timeout = window.setTimeout(() => {
      delete window.__nearkaamOnAd;
      resolve(false);
    }, 120_000);
    window.__nearkaamOnAd = (payload: string) => {
      window.clearTimeout(timeout);
      delete window.__nearkaamOnAd;
      try {
        const result = JSON.parse(payload) as { kind?: string; shown?: boolean; rewarded?: boolean };
        if (result.kind !== kind) {
          resolve(false);
          return;
        }
        resolve(kind === "rewarded" ? result.rewarded === true : result.shown === true);
      } catch {
        resolve(false);
      }
    };
  });
}

/** Requests a full-screen ad after a successful application. Never runs on app close. */
export async function showInterstitialAd(): Promise<boolean> {
  if (!isNativeAdMobAvailable() || typeof window.NearKaamAds?.showInterstitial !== "function") {
    return false;
  }
  const pending = waitForAd("interstitial");
  window.NearKaamAds.showInterstitial();
  return pending;
}

/** Grants a reward only after the Android app reports that the ad was watched to the end. */
export async function showRewardedAd(): Promise<boolean> {
  if (!isNativeAdMobAvailable() || typeof window.NearKaamAds?.showRewarded !== "function") {
    return false;
  }
  const pending = waitForAd("rewarded");
  window.NearKaamAds.showRewarded();
  return pending;
}

export function showNativeBanner(): void {
  window.NearKaamAds?.showBanner?.();
}

export function hideNativeBanner(): void {
  window.NearKaamAds?.hideBanner?.();
}

export function showNativeAd(): void {
  window.NearKaamAds?.showNative?.();
}

export function hideNativeAd(): void {
  window.NearKaamAds?.hideNative?.();
}
