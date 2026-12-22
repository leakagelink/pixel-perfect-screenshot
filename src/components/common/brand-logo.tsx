import { Link } from "@tanstack/react-router";
import { BRAND } from "@/constants/brand";
import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
  return (
    <span className={cn("grid size-9 shrink-0 place-items-center rounded-xl bg-brand shadow-soft", className)} aria-hidden="true">
      <svg viewBox="0 0 64 64" className="size-6" fill="none" stroke="white" strokeWidth="6" strokeLinecap="round">
        <path d="M14 40c6-14 12-20 18-20s12 6 18 20" />
        <path d="M22 46h20" />
      </svg>
    </span>
  );
}

export function BrandLogo({ className, light = false }: { className?: string; light?: boolean }) {
  return (
    <Link to="/" className={cn("flex items-center gap-2.5", className)} aria-label={`${BRAND.name} home`}>
      <BrandMark />
      <span className={cn("font-display text-lg font-bold", light ? "text-sidebar-accent-foreground" : "text-foreground")}>{BRAND.name}</span>
    </Link>
  );
}
