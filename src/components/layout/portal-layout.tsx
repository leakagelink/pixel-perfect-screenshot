import { Link } from "@tanstack/react-router";
import { Bell, Menu } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { useAppState } from "@/app/app-state";
import { AdSlot } from "@/components/advertising/ad-slot";
import { AdFreeBadge, DemoBadge } from "@/components/common/badges";
import { BrandLogo } from "@/components/common/brand-logo";
import { RoleSwitcher } from "@/components/navigation/role-switcher";
import { ThemeToggle } from "@/components/navigation/theme-toggle";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { CANDIDATE_TABS, navFor } from "@/constants/navigation";
import { roleMeta } from "@/constants/roles";
import type { Role } from "@/types";

type PortalKind = "candidate" | "employer" | "consultancy" | "publisher" | "admin";

function SidebarNav({ role, onNavigate }: { role: Role; onNavigate?: () => void }) {
  return (
    <nav className="space-y-5" aria-label={`${roleMeta(role).label} navigation`}>
      {navFor(role).map((group, index) => (
        <div key={group.label ?? index}>
          {group.label && <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-sidebar-foreground/50">{group.label}</p>}
          <ul className="space-y-0.5">
            {group.items.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  {...(onNavigate ? { onClick: onNavigate } : {})}
                  activeOptions={{ exact: true }}
                  className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                  activeProps={{ className: "bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary" }}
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
  const [menuOpen, setMenuOpen] = useState(false);
  // The admin area serves both administrator roles; other areas map 1:1 to a role.
  const activeRole: Role = portal === "admin" ? (role === "superadmin" ? "superadmin" : "admin") : portal;

  useEffect(() => {
    if (role !== activeRole) setRole(activeRole);
  }, [role, activeRole, setRole]);

  const meta = roleMeta(activeRole);
  const isCandidate = portal === "candidate";

  return (
    <div className="min-h-screen bg-background lg:pl-64">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-sidebar lg:flex">
        <div className="flex h-16 shrink-0 items-center px-5"><BrandLogo light /></div>
        <div className="no-scrollbar flex-1 overflow-y-auto px-3 pb-6"><SidebarNav role={activeRole} /></div>
      </aside>

      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="left" className="w-72 overflow-y-auto border-sidebar-border bg-sidebar p-0 text-sidebar-foreground">
          <SheetHeader className="px-5 pt-5"><SheetTitle className="text-sidebar-accent-foreground">{meta.label} menu</SheetTitle></SheetHeader>
          <div className="px-3 pb-8"><SidebarNav role={activeRole} onNavigate={() => setMenuOpen(false)} /></div>
        </SheetContent>
      </Sheet>

      <header className="sticky top-0 z-20 border-b border-border/60 bg-background/80 backdrop-blur-xl">
        <div className="flex h-16 items-center gap-2 px-4 sm:px-6">
          <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu" onClick={() => setMenuOpen(true)}><Menu /></Button>
          <div className="hidden items-center gap-2 sm:flex">
            <DemoBadge label="Frontend preview" />
            {isCandidate && isAdFree && <AdFreeBadge />}
          </div>
          <div className="ml-auto flex items-center gap-1.5">
            <RoleSwitcher />
            <ThemeToggle />
            {isCandidate && (
              <Button asChild variant="ghost" size="icon" aria-label="Notifications"><Link to="/candidate/notifications"><Bell /></Link></Button>
            )}
          </div>
        </div>
      </header>

      <main className={`mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8 ${isCandidate ? "pb-24 lg:pb-8" : ""}`}>
        {isCandidate && <AdSlot placement="banner" slotId="candidate-top-banner" className="mb-6" />}
        {children}
      </main>

      {isCandidate && (
        <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 backdrop-blur-xl lg:hidden" aria-label="Quick navigation">
          <ul className="grid grid-cols-5">
            {CANDIDATE_TABS.map((tab) => (
              <li key={tab.to}>
                <Link to={tab.to} activeOptions={{ exact: true }} className="flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium text-muted-foreground" activeProps={{ className: "text-primary" }}>
                  <tab.icon className="size-5" />{tab.label}
                </Link>
              </li>
            ))}
            <li>
              <button type="button" onClick={() => setMenuOpen(true)} className="flex w-full flex-col items-center gap-1 py-2.5 text-[11px] font-medium text-muted-foreground">
                <Menu className="size-5" />More
              </button>
            </li>
          </ul>
        </nav>
      )}
    </div>
  );
}
