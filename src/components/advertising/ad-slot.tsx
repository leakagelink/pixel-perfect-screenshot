import { Gift, Megaphone } from "lucide-react";
import { useEffect, useState } from "react";
import { useAppState } from "@/app/app-state";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { AD_PLACEMENTS, AD_RULES } from "@/constants/ads";
import { useAction } from "@/hooks/use-action";
import { services } from "@/services";
import { cn } from "@/lib/utils";
import {
  admobUnitId,
  hideNativeAd,
  hideNativeBanner,
  isNativeAdMobAvailable,
  showNativeAd,
  showNativeBanner,
  showRewardedAd,
} from "@/services/ads/admob";

export type AdPlacement = "banner" | "native" | "interstitial";

const LABEL: Record<AdPlacement, string> = {
  banner: "Advertisement",
  native: "Sponsored",
  interstitial: "Advertisement",
};

const FORMAT_FOR_PLACEMENT: Record<AdPlacement, "banner" | "native" | "interstitial"> = {
  banner: "banner",
  native: "native",
  interstitial: "interstitial",
};

/**
 * Reserved ad space. The AdMob SDK runs in the native Android app.
 * Web never invents an impression. Native ads run only in the Android app.
 */
export function AdSlot({
  placement,
  slotId,
  className,
}: {
  placement: AdPlacement;
  slotId: string;
  className?: string;
}) {
  const { isAdFree } = useAppState();
  useEffect(() => {
    if (isAdFree || placement === "interstitial") return;
    if (placement === "banner") {
      showNativeBanner();
      return () => hideNativeBanner();
    }
    showNativeAd();
    return () => hideNativeAd();
  }, [isAdFree, placement]);
  if (isAdFree) return null;
  const format = FORMAT_FOR_PLACEMENT[placement];
  const nativeApp = isNativeAdMobAvailable();
  return (
    <aside
      data-ad-slot={slotId}
      data-ad-placement={placement}
      data-ad-unit={admobUnitId(format)}
      aria-label="Advertisement"
      className={cn(
        "flex items-center gap-3 rounded-xl border border-dashed border-border bg-muted/50 px-4 text-xs text-muted-foreground",
        placement === "banner" ? "min-h-14 py-3" : "min-h-24 py-6",
        className,
      )}
    >
      <Megaphone className="size-4 shrink-0" />
      <span className="min-w-0">
        <span className="font-medium text-foreground">{LABEL[placement]}</span>
        <span className="mt-0.5 block">
          {nativeApp
            ? "Google AdMob ad. NearKaam is free to use."
            : "Ad space for the NearKaam Android app. NearKaam is free to use."}
        </span>
      </span>
    </aside>
  );
}

/** Rewarded placement: states the reward up front and never pretends an ad was watched. */
export function RewardedAdCard({
  reward = AD_RULES.rewardedReward,
  slotId = AD_PLACEMENTS.overviewRewarded,
}: {
  reward?: string;
  slotId?: string;
}) {
  const { isAdFree } = useAppState();
  const [open, setOpen] = useState(false);
  const claim = useAction(() => services.account.claimAdReward(), { invalidate: ["agent-usage"], success: "Reward added to today's AI limit" });
  if (isAdFree) return null;
  return (
    <aside
      data-ad-slot={slotId}
      data-ad-placement="rewarded"
      data-ad-unit={admobUnitId("rewarded")}
      className="surface flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex min-w-0 items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-teal/15 text-teal-ink">
          <Gift className="size-5" />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-foreground">Watch a short ad</p>
          <p className="text-sm text-muted-foreground">
            Reward for watching one short ad:{" "}
            <span className="font-medium text-foreground">{reward}</span>
          </p>
        </div>
      </div>
      <Button variant="outline" onClick={() => setOpen(true)}>
        See how it works
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rewarded ad</DialogTitle>
            <DialogDescription>
              You'll be asked before any ad plays. After you watch it to the end you get: {reward}.
              Closing early gives no reward. You can skip this and keep using the app.
            </DialogDescription>
          </DialogHeader>
          <p className="rounded-lg bg-muted px-3 py-2 text-sm text-muted-foreground">
            Rewarded ads play in the NearKaam Android app. A reward is given only after the ad is
            watched to the end.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Close
            </Button>
            <Button
              disabled={claim.isPending}
              onClick={() => {
                void showRewardedAd().then((watched) => {
                  if (watched) claim.mutate(undefined);
                  setOpen(false);
                });
              }}
            >
              Watch ad
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </aside>
  );
}
