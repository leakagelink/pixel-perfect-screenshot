import { Link } from "@tanstack/react-router";
import { BRAND } from "@/constants/brand";
import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "grid size-10 shrink-0 place-items-center overflow-hidden rounded-[10px] bg-[#001f62] shadow-soft",
        className,
      )}
      aria-hidden="true"
    >
      <img src="/icon-mark.png" alt="" className="size-full object-cover" />
    </span>
  );
}

export function BrandLogo({
  className,
  light = false,
  onClick,
}: {
  className?: string;
  light?: boolean;
  onClick?: () => void;
}) {
  return (
    <Link
      to="/"
      onClick={onClick}
      className={cn("flex min-w-0 items-center gap-2.5", className)}
      aria-label={`${BRAND.fullName} home`}
    >
      <BrandMark />
      <span className="min-w-0">
        <span
          className={cn(
            "block truncate font-display text-lg font-bold leading-none",
            light ? "text-sidebar-accent-foreground" : "text-foreground",
          )}
        >
          {BRAND.name}
        </span>
        <span
          className={cn(
            "mt-0.5 hidden truncate text-[11px] font-medium leading-none sm:block",
            light ? "text-sidebar-accent-foreground/70" : "text-muted-foreground",
          )}
        >
          {BRAND.tagline}
        </span>
      </span>
    </Link>
  );
}
