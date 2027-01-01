import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Bell, LogOut } from "lucide-react";
import { q } from "@/hooks/queries";
import { useLogout, useSession } from "@/hooks/use-session";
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
import { INDEPENDENCE_NOTICE } from "@/constants/brand";
import { navFor, PORTAL_TABS } from "@/constants/navigation";
import { roleMeta } from "@/constants/roles";
import type { Role } from "@/types";
import { canOpenPortal, currentAppPath, type PortalKind } from "@/utils/auth-redirect";

const sideLink =
  "flex min-h-12 w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground";

function NotificationBell() {
  const notifications = useQuery({ ...q.notifications(), refetchInterval: 60_000 });
  const unread = (notifications.data ?? []).filter((n) => !n.read).length;
  return (
    <Button asChild variant="ghost" size="icon" className="relative">
      <Link to="/candidate/notifications" aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}>
        <Bell />
        {unread > 0 && (
          <span className="absolute right-0.5 top-0.5 grid min-w-4 place-items-center rounded-full bg-destructive px-1 text-[10px] font-semibold leading-4 text-white">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </Link>
    </Button>
  );
}

function SidebarNav({ role, onNavigate, backToEmployer }: { role: Role; onNavigate?: () => void; backToEmployer?: boolean }) {
  const logout = useLogout();
  return (
    <nav className="space-y-5" aria-label={`${roleMeta(role).label} navigation`}>
      {backToEmployer && (
        <Link to="/employer" className={sideLink} {...(onNavigate ? { onClick: onNavigate } : {})}>
          <ArrowLeft className="size-4 shrink-0" />
          Back to employer dashboard
        </Link>
      )}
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
      <button type="button" className={sideLink} onClick={() => void logout()}>
        <LogOut className="size-4 shrink-0" />
        Log out
      </button>
      <p className="px-3 text-xs leading-relaxed text-sidebar-foreground/70">
        Disclaimer: {INDEPENDENCE_NOTICE}
      </p>
    </nav>
  );
}

/** Shell for every signed-in area: role navigation, top bar and the page content. */
export function PortalLayout({ portal, children }: { portal: PortalKind; children: ReactNode }) {
  const { role, setRole, isAdFree } = useAppState();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const { ready, user } = useSession();
  const adminRole = env.useMocks ? role : user?.role;
  const activeRole: Role =
    portal === "admin" ? (adminRole === "superadmin" ? "superadmin" : "admin") : portal;
  const allowed = Boolean(user) && (env.useMocks || canOpenPortal(user?.role ?? "candidate", portal));
  const sessionReady = ready && allowed;
  const backToEmployer = portal === "publisher" && user?.role === "employer";

  useEffect(() => {
    if (!ready) return;
    if (!user) {
      void navigate({ to: "/auth/login", search: { redirect: currentAppPath() }, replace: true });
    } else if (!allowed) {
      void navigate({ to: roleMeta(user.role).home, replace: true });
    }
  }, [ready, user, allowed, navigate]);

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
          <SidebarNav role={activeRole} backToEmployer={backToEmployer} />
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
            <SidebarNav role={activeRole} backToEmployer={backToEmployer} onNavigate={() => setMenuOpen(false)} />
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
            {isCandidate && <NotificationBell />}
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
