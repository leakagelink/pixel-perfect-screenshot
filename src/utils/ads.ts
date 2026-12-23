import { AD_RULES } from "@/constants/ads";

export function shouldInsertNativeAd(
  index: number,
  total: number,
  every = AD_RULES.nativeEvery,
): boolean {
  if (total <= 0 || every <= 0) return false;
  const position = index + 1;
  if (position % every === 0) return true;
  return position === total && total < every;
}

export function shouldShowPostApplyInterstitial(
  successfulApplies: number,
  every = AD_RULES.interstitialEveryApplies,
): boolean {
  if (successfulApplies < every || every < 2) return false;
  return successfulApplies % every === 0;
}

export function canWatchRewardedAd(watchedToday: number, cap = AD_RULES.rewardedDailyCap): boolean {
  return watchedToday < cap;
}
