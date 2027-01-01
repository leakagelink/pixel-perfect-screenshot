import { Link } from "@tanstack/react-router";
import {
  Building2,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  CreditCard,
  FileText,
  Handshake,
  Info,
  Mail,
  Megaphone,
  MessagesSquare,
  Newspaper,
  RotateCcw,
  Scale,
  Search,
  Shield,
  Sparkles,
  Star,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { BrandLogo } from "@/components/common/brand-logo";
import { AppTabBar } from "@/components/navigation/app-tab-bar";
import { ThemeToggle } from "@/components/navigation/theme-toggle";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { BRAND, INDEPENDENCE_NOTICE } from "@/constants/brand";
import { LEGAL_NAV, PUBLIC_MORE, PUBLIC_NAV, PUBLIC_TABS } from "@/constants/navigation";
import { roleMeta } from "@/constants/roles";
import { useLogout, useSession } from "@/hooks/use-session";

const linkClass =
  "rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground";

const MENU_ICONS: Record<string, LucideIcon> = {
  "/jobs": Search,
  "/gigs": Zap,
  "/career-tools": Wrench,
  "/employers": Building2,
  "/pricing": CreditCard,
  "/community": MessagesSquare,
  "/about": Info,
  "/how-it-works": Sparkles,
  "/recruitment-partners": Handshake,
  "/success-stories": Star,
  "/blog": Newspaper,
  "/faq": CircleHelp,
  "/contact": Mail,
  "/privacy": Shield,
  "/terms": Scale,
  "/ads-policy": Megaphone,
  "/refund-policy": RotateCcw,
  "/delete-account": Shield,
};

function MenuLink({
  to,
  label,
  onClick,
}: {
  to: string;
  label: string;
  onClick: () => void;
}) {
  const Icon = MENU_ICONS[to] ?? FileText;
  return (
    <Link
      to={to}
      onClick={onClick}
      className="flex min-h-11 items-center gap-3 rounded-xl bg-card px-3 py-2 text-sm font-medium text-foreground hover:bg-accent"
    >
      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
        <Icon className="size-4" />
      </span>
      <span className="min-w-0 flex-1">{label}</span>
      <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
    </Link>
  );
}

function Header() {
  const { user } = useSession();
  return (
    <header className="sticky top-0 z-40 border-b border-border/50 bg-background/88 pt-[env(safe-area-inset-top)] backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-2 px-4 sm:h-16 sm:gap-3 sm:px-6">
        <BrandLogo className="min-w-0" />
        <nav className="ml-4 hidden items-center lg:flex" aria-label="Main">
          {PUBLIC_NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={linkClass}
              activeProps={{ className: "text-foreground" }}
            >
              {item.label}
            </Link>
          ))}
          <DropdownMenu>
            <DropdownMenuTrigger className={`${linkClass} inline-flex items-center gap-1`}>
              More <ChevronDown className="size-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-52">
              {PUBLIC_MORE.map((item) => (
                <DropdownMenuItem key={item.to} asChild>
                  <Link to={item.to}>{item.label}</Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <Button
            asChild
            variant="ghost"
            size="icon"
            className="lg:hidden"
            aria-label="Search jobs"
          >
            <Link to="/jobs">
              <Search />
            </Link>
          </Button>
          <ThemeToggle />
          {user ? (
            <Button asChild className="hidden sm:inline-flex">
              <Link to={roleMeta(user.role).home}>My dashboard</Link>
            </Button>
          ) : (
            <>
              <Button asChild variant="ghost" className="hidden sm:inline-flex">
                <Link to="/auth/login">Log in</Link>
              </Button>
              <Button asChild className="hidden sm:inline-flex">
                <Link to="/auth/sign-up">Get started</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="mt-12 hidden bg-navy text-navy-foreground lg:mt-20 lg:block">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <BrandLogo light />
          <p className="mt-4 max-w-xs text-sm text-navy-foreground/70">{BRAND.description}</p>
        </div>
        {[
          { title: "Explore", links: PUBLIC_NAV },
          { title: "Company", links: PUBLIC_MORE },
          { title: "Legal", links: LEGAL_NAV },
        ].map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <h2 className="text-sm font-semibold text-navy-foreground">{column.title}</h2>
            <ul className="mt-3 space-y-2">
              {column.links.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="text-sm text-navy-foreground/70 hover:text-navy-foreground"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-navy-foreground/10">
        <p className="mx-auto max-w-7xl px-4 py-5 text-xs text-navy-foreground/60 sm:px-6">
          {BRAND.fullName} · {BRAND.supportEmail} · Find nearby jobs, build your career, earn while you grow.
        </p>
        <p className="mx-auto -mt-3 max-w-7xl px-4 pb-5 text-xs text-navy-foreground/60 sm:px-6">
          Disclaimer: {INDEPENDENCE_NOTICE}
        </p>
      </div>
    </footer>
  );
}

export function PublicLayout({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const { user } = useSession();
  const logout = useLogout();
  return (
    <div className="flex min-h-dvh max-w-full flex-col bg-background">
      <Header />
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="right"
          className="flex h-dvh w-full max-w-none flex-col gap-0 overflow-hidden p-0 pt-[env(safe-area-inset-top)] sm:max-w-sm"
        >
          <SheetHeader className="shrink-0 border-b border-border px-4 py-3 pr-14 text-left">
            <BrandLogo onClick={() => setOpen(false)} />
            <SheetTitle className="sr-only">{BRAND.fullName}</SheetTitle>
          </SheetHeader>
          <nav
            className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-3 py-3"
            aria-label="Mobile"
          >
            {[
              { title: "Explore", items: PUBLIC_NAV },
              { title: "Company", items: PUBLIC_MORE },
              { title: "Legal", items: LEGAL_NAV },
            ].map((group) => (
              <div key={group.title}>
                <p className="px-1 pb-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                  {group.title}
                </p>
                <div className="flex flex-col gap-1.5">
                  {group.items.map((item) => (
                    <MenuLink
                      key={item.to}
                      to={item.to}
                      label={item.label}
                      onClick={() => setOpen(false)}
                    />
                  ))}
                </div>
              </div>
            ))}
            <p className="px-1 text-xs leading-relaxed text-muted-foreground">
              Disclaimer: {INDEPENDENCE_NOTICE}
            </p>
          </nav>
          <div className="shrink-0 border-t border-border bg-background px-3 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
            {user ? (
              <div className="grid grid-cols-2 gap-2">
                <Button variant="outline" className="h-11" onClick={() => void logout()}>
                  Log out
                </Button>
                <Button asChild className="h-11">
                  <Link to={roleMeta(user.role).home} onClick={() => setOpen(false)}>
                    My dashboard
                  </Link>
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Button asChild variant="outline" className="h-11">
                  <Link to="/auth/login" onClick={() => setOpen(false)}>
                    Log in
                  </Link>
                </Button>
                <Button asChild className="h-11">
                  <Link to="/auth/sign-up" onClick={() => setOpen(false)}>
                    Sign up
                  </Link>
                </Button>
              </div>
            )}
          </div>
        </SheetContent>
      </Sheet>
      <main className="app-pad min-w-0 max-w-full flex-1 lg:pb-0">{children}</main>
      <Footer />
      <AppTabBar tabs={PUBLIC_TABS} onMore={() => setOpen(true)} moreLabel="Account" />
    </div>
  );
}

/** Standard container + heading for inner marketing pages. */
export function PublicPage({
  eyebrow,
  title,
  lead,
  children,
}: {
  eyebrow?: string;
  title: string;
  lead?: string;
  children: ReactNode;
}) {
  return (
    <PublicLayout>
      <section className="bg-hero">
        <div className="mx-auto max-w-7xl px-4 pb-6 pt-6 sm:px-6 sm:pb-10 sm:pt-14">
          {eyebrow && <p className="text-sm font-semibold text-primary">{eyebrow}</p>}
          <h1 className="mt-1 max-w-3xl text-[1.75rem] font-extrabold text-foreground sm:mt-2 sm:text-5xl">
            {title}
          </h1>
          {lead && (
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground sm:mt-4 sm:text-lg">
              {lead}
            </p>
          )}
        </div>
      </section>
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10">{children}</div>
    </PublicLayout>
  );
}
