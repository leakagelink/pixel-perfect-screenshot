import { Gift, Megaphone } from "lucide-react";
import { useState } from "react";
import { useAppState } from "@/app/app-state";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { notifyBackendNeeded } from "@/hooks/use-action";

export type AdPlacement = "banner" | "native" | "interstitial";

const LABEL: Record<AdPlacement, string> = {
  banner: "Banner ad placement",
  native: "Native ad placement",
  interstitial: "Interstitial ad placement",
};

/**
 * Reserved ad space. No ads are served on the web: the AdMob SDK is integrated in the native
 * Android app. Paid members never see these placements.
 */
export function AdSlot({ placement, slotId, className }: { placement: AdPlacement; slotId: string; className?: string }) {
  const { isAdFree } = useAppState();
  if (isAdFree) return null;
  return (
    <aside data-ad-slot={slotId} data-ad-placement={placement} aria-label="Advertisement placeholder"
      className={cn("flex items-center gap-3 rounded-xl border border-dashed border-border bg-muted/50 px-4 text-xs text-muted-foreground", placement === "banner" ? "py-3" : "py-6", className)}>
      <Megaphone className="size-4 shrink-0" />
      <span className="min-w-0"><span className="font-medium text-foreground">{LABEL[placement]}</span> — placeholder only, no ad is shown. Members on a paid plan don't see this space.</span>
    </aside>
  );
}

/** Rewarded placement: states the reward up front and never pretends an ad was watched. */
export function RewardedAdCard({ reward, slotId }: { reward: string; slotId: string }) {
  const { isAdFree } = useAppState();
  const [open, setOpen] = useState(false);
  if (isAdFree) return null;
  return (
    <aside data-ad-slot={slotId} data-ad-placement="rewarded" className="surface flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-teal/15 text-teal-ink"><Gift className="size-5" /></span>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-foreground">Rewarded ad placement</p>
          <p className="text-sm text-muted-foreground">Reward for watching one short ad: <span className="font-medium text-foreground">{reward}</span></p>
        </div>
      </div>
      <Button variant="outline" onClick={() => setOpen(true)}>See how it works</Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rewarded ad</DialogTitle>
            <DialogDescription>
              In the Android app, you'll be asked before any ad plays. After you watch it to the end you get: {reward}. Closing early gives no reward.
            </DialogDescription>
          </DialogHeader>
          <p className="rounded-lg bg-muted px-3 py-2 text-sm text-muted-foreground">Ads are not served in this web preview, so no reward can be granted here.</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Close</Button>
            <Button onClick={() => { notifyBackendNeeded("Rewarded ads"); setOpen(false); }}>Watch ad</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </aside>
  );
}
