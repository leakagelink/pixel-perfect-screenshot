import { Info } from "lucide-react";
import { INDEPENDENCE_NOTICE } from "@/constants/brand";
import { cn } from "@/lib/utils";

/** States that NearKaam is a private platform with no government affiliation. */
export function IndependenceNotice({ className }: { className?: string }) {
  return (
    <div
      role="note"
      aria-label="Disclaimer"
      className={cn(
        "flex gap-2.5 rounded-xl border border-border bg-muted/60 px-3 py-2.5 text-xs leading-relaxed text-muted-foreground sm:text-sm",
        className,
      )}
    >
      <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
      <p>
        <span className="font-semibold text-foreground">Disclaimer: </span>
        {INDEPENDENCE_NOTICE}
      </p>
    </div>
  );
}
