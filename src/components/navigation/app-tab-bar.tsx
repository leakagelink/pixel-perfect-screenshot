import { Link } from "@tanstack/react-router";
import { Menu } from "lucide-react";
import type { NavItem } from "@/constants/navigation";
import { cn } from "@/lib/utils";

const HOME_PATHS = new Set([
  "/",
  "/candidate",
  "/employer",
  "/consultancy",
  "/publisher",
  "/admin",
]);

export function AppTabBar({
  tabs,
  onMore,
  moreLabel = "More",
}: {
  tabs: NavItem[];
  onMore?: () => void;
  moreLabel?: string;
}) {
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border/70 bg-background/94 pb-[env(safe-area-inset-bottom)] shadow-[0_-10px_28px_-20px_oklch(0.235_0.06_266_/_40%)] backdrop-blur-xl lg:hidden"
      aria-label="App navigation"
    >
      <ul className={cn("grid", onMore ? "grid-cols-5" : "grid-cols-4")}>
        {tabs.map((tab) => (
          <li key={tab.to}>
            <Link
              to={tab.to}
              activeOptions={{ exact: HOME_PATHS.has(tab.to) }}
              className="group flex min-h-14 flex-col items-center justify-center gap-0.5 px-1 text-[11px] font-medium text-muted-foreground"
              activeProps={{ className: "text-primary" }}
            >
              <span className="grid size-8 place-items-center rounded-full transition-colors group-data-[status=active]:bg-primary/12">
                <tab.icon className="size-5" />
              </span>
              {tab.label}
            </Link>
          </li>
        ))}
        {onMore && (
          <li>
            <button
              type="button"
              onClick={onMore}
              className="flex min-h-14 w-full flex-col items-center justify-center gap-0.5 px-1 text-[11px] font-medium text-muted-foreground"
            >
              <span className="grid size-8 place-items-center rounded-full">
                <Menu className="size-5" />
              </span>
              {moreLabel}
            </button>
          </li>
        )}
      </ul>
    </nav>
  );
}
