import { useAppState } from "@/app/app-state";
import { showInterstitialAd } from "@/services/ads/admob";
import { shouldShowPostApplyInterstitial } from "@/utils/ads";

const APPLY_COUNT_KEY = "nearkaam.apply-count";

function readApplyCount(): number {
  try {
    return Number(window.sessionStorage.getItem(APPLY_COUNT_KEY) ?? "0") || 0;
  } catch {
    return 0;
  }
}

function writeApplyCount(count: number): void {
  try {
    window.sessionStorage.setItem(APPLY_COUNT_KEY, String(count));
  } catch {
    // Ignore storage failures; frequency capping is best-effort in the preview.
  }
}

/** Records a successful application and may request a post-apply interstitial. Never runs on app close. */
export function usePostApplyAd() {
  const { isAdFree } = useAppState();

  return async function afterSuccessfulApply(): Promise<void> {
    if (isAdFree || typeof window === "undefined") return;
    const next = readApplyCount() + 1;
    writeApplyCount(next);
    if (!shouldShowPostApplyInterstitial(next)) return;
    await showInterstitialAd();
  };
}
