import { ShieldCheck, Sparkles, Wallet } from "lucide-react";
import type { ReactNode } from "react";
import { BrandLogo } from "@/components/common/brand-logo";
import { ThemeToggle } from "@/components/navigation/theme-toggle";
import { BRAND } from "@/constants/brand";

const POINTS = [
  { icon: Sparkles, text: "Jobs, gigs and career tools in one place" },
  { icon: ShieldCheck, text: "Verified employers and clear safety guidance" },
  { icon: Wallet, text: "Earn through microtasks while you search" },
];

export function AuthLayout({
  title,
  subtitle,
  children,
  wide = false,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <div className="grid min-h-dvh max-w-full bg-background lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <aside className="relative hidden overflow-hidden bg-navy p-10 text-navy-foreground lg:flex lg:flex-col lg:justify-between">
        <div className="absolute inset-0 bg-hero opacity-70" aria-hidden="true" />
        <div className="relative">
          <BrandLogo light />
        </div>
        <div className="relative">
          <p className="font-display text-3xl font-bold leading-tight">
            Your career deserves more than just job listings.
          </p>
          <ul className="mt-8 space-y-4">
            {POINTS.map((point) => (
              <li
                key={point.text}
                className="flex items-center gap-3 text-sm text-navy-foreground/80"
              >
                <span className="grid size-9 place-items-center rounded-xl bg-navy-foreground/10">
                  <point.icon className="size-4" />
                </span>
                {point.text}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-xs text-navy-foreground/50">
          {BRAND.fullName}
        </p>
      </aside>
      <div className="flex flex-col">
        <div className="flex items-center justify-between px-4 pb-2 pt-[max(1rem,env(safe-area-inset-top))] lg:justify-end">
          <div className="lg:hidden">
            <BrandLogo />
          </div>
          <ThemeToggle />
        </div>
        <main className="flex flex-1 items-start justify-center px-4 pb-[max(2rem,env(safe-area-inset-bottom))] pt-2 sm:items-center sm:pt-0">
          <div
            className={`surface w-full p-5 sm:border-0 sm:bg-transparent sm:p-0 sm:shadow-none ${wide ? "max-w-2xl" : "max-w-md"}`}
          >
            <h1 className="text-[1.65rem] font-bold text-foreground sm:text-3xl">{title}</h1>
            {subtitle && <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>}
            <div className="mt-6 sm:mt-8">{children}</div>
          </div>
        </main>
      </div>
    </div>
  );
}
