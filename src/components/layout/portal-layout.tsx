import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { Bell } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { useAppState } from "@/app/app-state";
import { AdSlot } from "@/components/advertising/ad-slot";
import { AdFreeBadge } from "@/components/common/badges";
import { BrandLogo } from "@/components/common/brand-logo";
import { AppTabBar } from "@/components/navigation/app-tab-bar";
import { RoleSwitcher } from "@/components/navigation/role-switcher";
import { ThemeToggle } from "@/components/navigation/theme-toggle";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { env } from "@/config/env";
import { AD_PLACEMENTS } from "@/constants/ads";
import { navFor, PORTAL_TABS } from "@/constants/navigation";
import { roleMeta } from "@/constants/roles";
import { sessionStore } from "@/services/api/session";
import type { Role } from "@/types";
import { currentAppPath } from "@/utils/auth-redirect";

type PortalKind = "candidate" | "employer" | "consultancy" | "publisher" | "admin";

function SidebarNav({ role, onNavigate }: { role: Role; onNavigate?: () => void }) {
  return (
    <nav className="space-y-5" aria-label={`${roleMeta(role).label} navigation`}>
      {navFor(role).map((group, index) => (
        <div key={group.label ?? index}>
          {group.label && (
            <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-sidebar-foreground/50">
              {group.label}
            </p>
          )}
          <ul className="space-y-0.5">
            {group.items.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  {...(onNavigate ? { onClick: onNavigate } : {})}
                  activeOptions={{ exact: true }}
                  className="flex min-h-12 items-center gap-3 rounded-xl px-3 py-3 text-sm text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                  activeProps={{
                    className:
                      "bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary",
                  }}
                >
                  <item.icon className="size-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

/** Shell for every signed-in area: role navigation, top bar and the page content. */
export function PortalLayout({ portal, children }: { portal: PortalKind; children: ReactNode }) {
  const { role, setRole, isAdFree } = useAppState();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [sessionReady, setSessionReady] = useState(false);
  const activeRole: Role =
    portal === "admin" ? (role === "superadmin" ? "superadmin" : "admin") : portal;

  useEffect(() => {
    if (!sessionStore.getAccessToken()) {
      void navigate({
        to: "/auth/login",
        search: { redirect: currentAppPath() },
      });
      return;
    }
    setSessionReady(true);
  }, [navigate]);

  useEffect(() => {
    if (role !== activeRole) setRole(activeRole);
  }, [role, activeRole, setRole]);

  const meta = roleMeta(activeRole);
  const isCandidate = portal === "candidate";
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const hideCandidateBanner = pathname.startsWith("/candidate/checkout");

  if (!sessionReady) {
    return (
      <div className="grid min-h-dvh place-items-center bg-background px-4 text-sm text-muted-foreground">
        Checking your account…
      </div>
    );
  }

  return (
    <div className="min-h-dvh max-w-full bg-background lg:pl-64">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-sidebar lg:flex">
        <div className="flex h-16 shrink-0 items-center px-5">
          <BrandLogo light />
        </div>
        <div className="no-scrollbar flex-1 overflow-y-auto px-3 pb-6">
          <SidebarNav role={activeRole} />
        </div>
      </aside>

      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent
          side="left"
          className="flex h-dvh w-full max-w-none flex-col gap-0 overflow-hidden border-sidebar-border bg-sidebar p-0 pt-[max(0.5rem,env(safe-area-inset-top))] pb-[env(safe-area-inset-bottom)] text-sidebar-foreground sm:max-w-sm"
        >
          <SheetHeader className="shrink-0 gap-3 px-4 pt-3 pr-14 text-left">
            <BrandLogo light onClick={() => setMenuOpen(false)} />
            <SheetTitle className="text-sidebar-accent-foreground">{meta.label}</SheetTitle>
          </SheetHeader>
          <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-4 pt-3">
            <SidebarNav role={activeRole} onNavigate={() => setMenuOpen(false)} />
          </div>
        </SheetContent>
      </Sheet>

      <header className="sticky top-0 z-20 border-b border-border/50 bg-background/88 pt-[env(safe-area-inset-top)] backdrop-blur-xl">
        <div className="flex h-14 items-center gap-2 px-4 sm:h-16 sm:px-6">
          <div className="lg:hidden">
            <BrandLogo />
          </div>
          <div className="hidden items-center gap-2 sm:flex">
            {isCandidate && isAdFree && <AdFreeBadge />}
          </div>
          <div className="ml-auto flex items-center gap-1">
            {env.useMocks && (
              <div className="hidden sm:block">
                <RoleSwitcher />
              </div>
            )}
            <ThemeToggle />
            {isCandidate && (
              <Button asChild variant="ghost" size="icon" aria-label="Notifications">
                <Link to="/candidate/notifications">
                  <Bell />
                </Link>
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="app-pad mx-auto w-full min-w-0 max-w-7xl px-4 py-4 sm:px-6 sm:py-8 lg:pb-8">
        {isCandidate && !hideCandidateBanner && (
          <AdSlot
            placement="banner"
            slotId={AD_PLACEMENTS.candidateTopBanner}
            className="mb-4 sm:mb-6"
          />
        )}
        {children}
      </main>

      <AppTabBar tabs={PORTAL_TABS[activeRole]} onMore={() => setMenuOpen(true)} />
    </div>
  );
}
