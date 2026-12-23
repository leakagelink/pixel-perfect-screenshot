import { env } from "@/config/env";
import { ADMOB, ADMOB_TEST_UNITS, type AdFormat } from "@/constants/ads";

const useTestAds = env.useTestAds;

export function admobUnitId(format: AdFormat): string {
  return useTestAds ? ADMOB_TEST_UNITS[format] : ADMOB.units[format];
}

export function isNativeAdMobAvailable(): boolean {
  return typeof window !== "undefined" && "NearKaamAds" in window;
}

/**
 * Web cannot load the AdMob SDK. A future Android wrapper can expose window.NearKaamAds.
 * These helpers never pretend an ad was shown or a reward was granted.
 */
export async function showInterstitialAd(): Promise<boolean> {
  return false;
}

export async function showRewardedAd(): Promise<boolean> {
  return false;
}
