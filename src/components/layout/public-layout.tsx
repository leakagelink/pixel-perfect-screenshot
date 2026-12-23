import { Link } from "@tanstack/react-router";
import { ChevronDown, Search } from "lucide-react";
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
import { BRAND } from "@/constants/brand";
import { LEGAL_NAV, PUBLIC_MORE, PUBLIC_NAV, PUBLIC_TABS } from "@/constants/navigation";

const linkClass =
  "rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground";

function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/50 bg-background/88 pt-[env(safe-area-inset-top)] backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-3 px-4 sm:h-16 sm:px-6">
        <BrandLogo />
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
          <Button asChild variant="ghost" className="hidden sm:inline-flex">
            <Link to="/auth/login">Log in</Link>
          </Button>
          <Button asChild className="hidden sm:inline-flex">
            <Link to="/auth/sign-up">Get started</Link>
          </Button>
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
          {BRAND.fullName} · Find nearby jobs, build your career, earn while you grow.
        </p>
      </div>
    </footer>
  );
}

export function PublicLayout({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <Header />
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="right" className="w-[min(22rem,100vw)] overflow-y-auto">
          <SheetHeader>
            <SheetTitle>{BRAND.fullName}</SheetTitle>
          </SheetHeader>
          <nav className="flex flex-col gap-1 px-4 pb-6" aria-label="Mobile">
            {[...PUBLIC_NAV, ...PUBLIC_MORE, ...LEGAL_NAV].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-3 text-sm font-medium text-foreground hover:bg-accent"
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Button asChild variant="outline">
                <Link to="/auth/login" onClick={() => setOpen(false)}>
                  Log in
                </Link>
              </Button>
              <Button asChild>
                <Link to="/auth/sign-up" onClick={() => setOpen(false)}>
                  Sign up
                </Link>
              </Button>
            </div>
            <Button asChild variant="secondary" className="mt-2">
              <Link to="/candidate" onClick={() => setOpen(false)}>
                Open app
              </Link>
            </Button>
          </nav>
        </SheetContent>
      </Sheet>
      <main className="app-pad flex-1 lg:pb-0">{children}</main>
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
