import { Link } from "@tanstack/react-router";
import { ChevronDown, Menu } from "lucide-react";
import { useState, type ReactNode } from "react";
import { BrandLogo } from "@/components/common/brand-logo";
import { ThemeToggle } from "@/components/navigation/theme-toggle";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { BRAND } from "@/constants/brand";
import { LEGAL_NAV, PUBLIC_MORE, PUBLIC_NAV } from "@/constants/navigation";

const linkClass = "rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground";

function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
        <BrandLogo />
        <nav className="ml-4 hidden items-center lg:flex" aria-label="Main">
          {PUBLIC_NAV.map((item) => (
            <Link key={item.to} to={item.to} className={linkClass} activeProps={{ className: "text-foreground" }}>{item.label}</Link>
          ))}
          <DropdownMenu>
            <DropdownMenuTrigger className={`${linkClass} inline-flex items-center gap-1`}>More <ChevronDown className="size-4" /></DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-52">
              {PUBLIC_MORE.map((item) => (
                <DropdownMenuItem key={item.to} asChild><Link to={item.to}>{item.label}</Link></DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </nav>
        <div className="ml-auto flex items-center gap-1.5">
          <ThemeToggle />
          <Button asChild variant="ghost" className="hidden sm:inline-flex"><Link to="/auth/login">Log in</Link></Button>
          <Button asChild className="hidden sm:inline-flex"><Link to="/auth/sign-up">Sign up</Link></Button>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild><Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu"><Menu /></Button></SheetTrigger>
            <SheetContent side="right" className="w-80 overflow-y-auto">
              <SheetHeader><SheetTitle>{BRAND.name}</SheetTitle></SheetHeader>
              <nav className="flex flex-col gap-1 px-4 pb-6" aria-label="Mobile">
                {[...PUBLIC_NAV, ...PUBLIC_MORE].map((item) => (
                  <Link key={item.to} to={item.to} onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 text-sm font-medium text-foreground hover:bg-accent">{item.label}</Link>
                ))}
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <Button asChild variant="outline"><Link to="/auth/login" onClick={() => setOpen(false)}>Log in</Link></Button>
                  <Button asChild><Link to="/auth/sign-up" onClick={() => setOpen(false)}>Sign up</Link></Button>
                </div>
                <Button asChild variant="secondary" className="mt-2"><Link to="/preview" onClick={() => setOpen(false)}>Preview dashboards</Link></Button>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="mt-20 bg-navy text-navy-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <BrandLogo light />
          <p className="mt-4 max-w-xs text-sm text-navy-foreground/70">{BRAND.description}</p>
          <Button asChild variant="secondary" size="sm" className="mt-5"><Link to="/preview">Preview dashboards</Link></Button>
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
                <li key={item.to}><Link to={item.to} className="text-sm text-navy-foreground/70 hover:text-navy-foreground">{item.label}</Link></li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-navy-foreground/10">
        <p className="mx-auto max-w-7xl px-4 py-5 text-xs text-navy-foreground/60 sm:px-6">
          Frontend preview. All listings, people, companies and figures shown are demo data for design purposes.
        </p>
      </div>
    </footer>
  );
}

export function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

/** Standard container + heading for inner marketing pages. */
export function PublicPage({ eyebrow, title, lead, children }: { eyebrow?: string; title: string; lead?: string; children: ReactNode }) {
  return (
    <PublicLayout>
      <section className="bg-hero">
        <div className="mx-auto max-w-7xl px-4 pb-10 pt-14 sm:px-6 sm:pt-20">
          {eyebrow && <p className="text-sm font-semibold text-primary">{eyebrow}</p>}
          <h1 className="mt-2 max-w-3xl text-4xl font-extrabold text-foreground sm:text-5xl">{title}</h1>
          {lead && <p className="mt-4 max-w-2xl text-lg text-muted-foreground">{lead}</p>}
        </div>
      </section>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">{children}</div>
    </PublicLayout>
  );
}
