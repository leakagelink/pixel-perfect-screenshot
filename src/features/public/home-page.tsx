import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  Bot,
  Building2,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Wallet,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { GigCard } from "@/components/cards/gig-card";
import { PlanCard } from "@/components/cards/plan-card";
import { DemoBadge, IllustrativeNote, VerifiedBadge } from "@/components/common/badges";
import { InitialsAvatar } from "@/components/common/page";
import { Async, LoadingCards } from "@/components/common/states";
import { PublicLayout } from "@/components/layout/public-layout";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BRAND } from "@/constants/brand";
import { CITIES, JOB_CATEGORIES } from "@/constants/catalog";
import { FAQS, HOW_IT_WORKS, SUCCESS_STORIES } from "@/constants/content";
import { PLANS } from "@/constants/plans";
import { q } from "@/hooks/queries";
import { formatSalaryRange } from "@/utils/format";

function SectionHeading({
  eyebrow,
  title,
  lead,
  action,
}: {
  eyebrow: string;
  title: string;
  lead?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-4 flex flex-col gap-3 sm:mb-8 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-wide text-primary sm:text-sm sm:normal-case sm:tracking-normal">
          {eyebrow}
        </p>
        <h2 className="mt-1 text-[1.35rem] font-bold text-foreground sm:text-4xl">{title}</h2>
        {lead && <p className="mt-2 text-sm text-muted-foreground sm:mt-3 sm:text-base">{lead}</p>}
      </div>
      {action}
    </div>
  );
}

function HeroSearch() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("any");
  const submit = (event: FormEvent) => {
    event.preventDefault();
    void navigate({
      to: "/jobs",
      search: { ...(query.trim() ? { q: query.trim() } : {}), ...(city !== "any" ? { city } : {}) },
    });
  };
  return (
    <form
      onSubmit={submit}
      className="glass grid gap-2 rounded-2xl p-2 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_auto]"
      role="search"
      aria-label="Search jobs"
    >
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          aria-label="Job title, skill or company"
          placeholder="Job title, skill or company"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="h-11 border-0 bg-transparent pl-9 shadow-none sm:h-12"
        />
      </div>
      <Select value={city} onValueChange={setCity}>
        <SelectTrigger
          aria-label="City"
          className="h-11 w-full border-0 bg-transparent shadow-none sm:h-12"
        >
          <MapPin className="text-muted-foreground" />
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="any">Any city</SelectItem>
          {CITIES.map((c) => (
            <SelectItem key={c} value={c}>
              {c}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button type="submit" size="lg" className="h-11 sm:h-12">
        Search jobs
      </Button>
    </form>
  );
}

function AgentPreview() {
  return (
    <div className="surface p-5">
      <div className="flex items-center gap-3 border-b border-border pb-4">
        <span className="grid size-10 place-items-center rounded-xl bg-brand text-primary-foreground">
          <Bot className="size-5" />
        </span>
        <div>
          <p className="text-sm font-semibold text-foreground">AI Career Agent</p>
          <p className="text-xs text-muted-foreground">Sample conversation</p>
        </div>
      </div>
      <div className="space-y-3 pt-4 text-sm">
        <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-primary-foreground">
          Which accounts jobs near Indore suit a B.Com fresher?
        </p>
        <p className="w-fit max-w-[85%] rounded-2xl rounded-bl-md bg-muted px-4 py-2.5 text-foreground">
          I found three that match your skills. Two ask for Tally, which you already have. Shall I
          improve your resume summary before you apply?
        </p>
        <div className="flex flex-wrap gap-2">
          {["Improve my resume", "Prepare me for an interview", "Draft a cover letter"].map(
            (prompt) => (
              <span
                key={prompt}
                className="rounded-full border border-border px-3 py-1.5 text-xs text-muted-foreground"
              >
                {prompt}
              </span>
            ),
          )}
        </div>
      </div>
    </div>
  );
}

export function HomePage() {
  const jobs = useQuery(q.jobs());
  const gigs = useQuery(q.gigs());
  const companies = useQuery(q.companies());

  return (
    <PublicLayout>
      <section className="relative overflow-hidden bg-hero">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 pb-6 pt-5 sm:gap-12 sm:px-6 sm:pb-16 sm:pt-16 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-center lg:pb-24 lg:pt-20">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-border bg-card/70 px-3 py-1 text-xs font-medium text-muted-foreground">
              <Sparkles className="size-3.5 text-primary" />
              {BRAND.fullName}
            </p>
            <h1 className="mt-3 text-[1.85rem] font-extrabold leading-[1.12] text-foreground sm:mt-5 sm:text-6xl sm:leading-[1.08]">
              Your Career Deserves More Than <span className="text-brand">Just Job Listings.</span>
            </h1>
            <p className="mt-3 max-w-xl text-sm text-muted-foreground sm:mt-5 sm:text-lg">
              Discover opportunities, connect with employers, grow your skills and earn while
              building your future.
            </p>
            <div className="mt-4 max-w-2xl sm:mt-8">
              <HeroSearch />
            </div>
            <div className="mt-4 flex gap-2 overflow-x-auto pb-1 no-scrollbar sm:mt-7 sm:flex-wrap sm:gap-3 sm:overflow-visible">
              <Button asChild size="lg" className="h-11 shrink-0 px-5 sm:h-12 sm:px-6">
                <Link to="/jobs">
                  Find jobs <ArrowRight />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="h-11 shrink-0 bg-card px-5 sm:h-12 sm:px-6"
              >
                <Link to="/gigs">Explore gigs</Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="secondary"
                className="h-11 shrink-0 px-5 sm:hidden"
              >
                <Link to="/auth/sign-up">Join free</Link>
              </Button>
            </div>
          </div>
          <div className="relative hidden lg:block" aria-hidden="true">
            <div className="glass rounded-3xl p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-foreground">Today for you</p>
                <DemoBadge label="Sample" />
              </div>
              <div className="mt-4 space-y-3">
                {[
                  { t: "Senior Accountant", c: "Konkan Fintech · Mumbai", m: "92% match" },
                  { t: "Data entry — quick batch", c: "Microtask · Online", m: "₹15 per task" },
                  { t: "Interview practice", c: "HR round · 15 min", m: "Due today" },
                ].map((row) => (
                  <div
                    key={row.t}
                    className="flex items-center justify-between gap-3 rounded-2xl bg-card p-4 shadow-soft"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">{row.t}</p>
                      <p className="truncate text-xs text-muted-foreground">{row.c}</p>
                    </div>
                    <span className="shrink-0 rounded-full bg-accent px-2.5 py-1 text-xs font-medium text-accent-foreground">
                      {row.m}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-navy p-4 text-navy-foreground">
                  <Wallet className="size-5" />
                  <p className="mt-3 text-xs opacity-70">Wallet (sample)</p>
                  <p className="font-display text-xl font-bold">₹3,480</p>
                </div>
                <div className="rounded-2xl bg-card p-4 shadow-soft">
                  <UserCheck className="size-5 text-success" />
                  <p className="mt-3 text-xs text-muted-foreground">Profile strength (sample)</p>
                  <p className="font-display text-xl font-bold text-foreground">78%</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-10 px-4 pt-6 sm:space-y-20 sm:px-6 sm:pt-16">
        <section aria-labelledby="categories">
          <SectionHeading eyebrow="Job categories" title="Start from what you're looking for" />
          <ul
            id="categories"
            className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-3 sm:overflow-visible sm:px-0 lg:grid-cols-6"
          >
            {JOB_CATEGORIES.map((category) => (
              <li key={category.label} className="shrink-0 sm:shrink">
                <Link
                  to="/jobs"
                  search={category.filter}
                  className="surface tap-card flex h-full items-center justify-between gap-2 rounded-full px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary sm:rounded-xl sm:p-4"
                >
                  {category.label}
                  <ArrowRight className="hidden size-4 shrink-0 opacity-50 sm:block" />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <SectionHeading
            eyebrow="Nearby opportunities"
            title="Work close to home"
            lead="Openings sorted by distance. Use the Nearby Job Radar in your dashboard to explore by area."
            action={
              <Button asChild variant="outline">
                <Link to="/jobs">See all jobs</Link>
              </Button>
            }
          />
          <Async query={jobs} loading={<LoadingCards count={3} />}>
            {(all) => (
              <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 md:mx-0 md:grid md:grid-cols-3 md:gap-4 md:overflow-visible md:px-0">
                {[...all]
                  .filter((j) => j.distanceKm > 0)
                  .sort((a, b) => a.distanceKm - b.distanceKm)
                  .slice(0, 3)
                  .map((job) => (
                    <Link
                      key={job.id}
                      to="/jobs/$jobId"
                      params={{ jobId: job.id }}
                      className="surface tap-card block w-[78vw] max-w-xs shrink-0 p-4 transition-shadow hover:shadow-elegant md:w-auto md:max-w-none md:p-5"
                    >
                      <div className="flex items-center gap-3">
                        <InitialsAvatar initials={job.companyInitials} />
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-foreground">{job.title}</p>
                          <p className="truncate text-sm text-muted-foreground">{job.company}</p>
                        </div>
                      </div>
                      <p className="mt-4 flex items-center gap-1.5 text-sm text-muted-foreground">
                        <MapPin className="size-4" />
                        {job.city} · {job.distanceKm} km away (sample)
                      </p>
                      <p className="mt-1 text-sm font-medium text-foreground">
                        {formatSalaryRange(job.salaryMin, job.salaryMax)}
                      </p>
                    </Link>
                  ))}
              </div>
            )}
          </Async>
        </section>

        <section>
          <SectionHeading
            eyebrow="Gig marketplace"
            title="Earn while you search"
            lead="Microtasks, local gigs, digital projects and student opportunities."
            action={
              <Button asChild variant="outline">
                <Link to="/gigs">Explore gigs</Link>
              </Button>
            }
          />
          <Async query={gigs} loading={<LoadingCards count={3} />}>
            {(all) => (
              <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 md:mx-0 md:grid md:grid-cols-3 md:gap-4 md:overflow-visible md:px-0">
                {all
                  .filter((g) => g.popular)
                  .slice(0, 3)
                  .map((gig) => (
                    <div
                      key={gig.id}
                      className="w-[78vw] max-w-xs shrink-0 md:w-auto md:max-w-none"
                    >
                      <GigCard gig={gig} />
                    </div>
                  ))}
              </div>
            )}
          </Async>
        </section>

        <section className="grid gap-8 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="text-sm font-semibold text-primary">AI Career Agent</p>
            <h2 className="mt-1 text-[1.35rem] font-bold text-foreground sm:text-4xl">
              A personal agent for your job search
            </h2>
            <p className="mt-3 text-muted-foreground">
              Ask for matching jobs, a stronger resume, a cover letter or interview practice. It
              suggests applications and you approve each one before anything is sent.
            </p>
            <Button asChild className="mt-6">
              <Link to="/career-tools">See all career tools</Link>
            </Button>
          </div>
          <AgentPreview />
        </section>

        <section>
          <SectionHeading
            eyebrow="Employer network"
            title="Hire directly, with trust built in"
            lead="Employers and recruitment partners get their own hiring workspace."
            action={
              <Button asChild variant="outline">
                <Link to="/employers">For employers</Link>
              </Button>
            }
          />
          <Async
            query={companies}
            loading={
              <LoadingCards count={4} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" />
            }
          >
            {(all) => (
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {all.slice(0, 8).map((company) => (
                  <li key={company.id}>
                    <Link
                      to="/companies/$companyId"
                      params={{ companyId: company.id }}
                      className="surface flex h-full items-center gap-3 p-4 hover:border-primary"
                    >
                      <InitialsAvatar initials={company.initials} />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {company.name}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">{company.industry}</p>
                        <div className="mt-1.5">
                          <VerifiedBadge verified={company.verified} />
                        </div>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Async>
          <div className="mt-4">
            <IllustrativeNote>
              Companies shown are fictional samples used to illustrate the employer network.
            </IllustrativeNote>
          </div>
        </section>

        <section>
          <SectionHeading
            eyebrow="How it works"
            title="From profile to pay cheque"
            action={
              <Button asChild variant="outline">
                <Link to="/how-it-works">Learn more</Link>
              </Button>
            }
          />
          <ol className="grid gap-4 md:grid-cols-5">
            {HOW_IT_WORKS.map((step, i) => (
              <li key={step.title} className="surface p-5">
                <span className="font-display text-3xl font-extrabold text-brand">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-3 text-base font-semibold text-foreground">{step.title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{step.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section>
          <SectionHeading
            eyebrow="Candidate success stories"
            title="What a good outcome looks like"
            action={
              <Button asChild variant="outline">
                <Link to="/success-stories">More stories</Link>
              </Button>
            }
          />
          <div className="grid gap-4 md:grid-cols-3">
            {SUCCESS_STORIES.slice(0, 3).map((story) => (
              <figure key={story.name} className="surface p-6">
                <blockquote className="text-foreground">“{story.quote}”</blockquote>
                <figcaption className="mt-4 text-sm text-muted-foreground">
                  <span className="font-semibold text-foreground">{story.name}</span> · {story.role}
                </figcaption>
              </figure>
            ))}
          </div>
          <div className="mt-4">
            <IllustrativeNote>
              Illustrative stories written for this design preview — not real testimonials.
            </IllustrativeNote>
          </div>
        </section>

        <section>
          <SectionHeading
            eyebrow="Membership plans"
            title="Free to start. Upgrade when you want more help."
            action={
              <Button asChild variant="outline">
                <Link to="/pricing">Compare plans</Link>
              </Button>
            }
          />
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {PLANS.map((plan) => (
              <PlanCard
                key={plan.id}
                plan={plan}
                action={
                  <Button
                    asChild
                    className="w-full"
                    variant={plan.highlighted ? "default" : "outline"}
                  >
                    <Link to="/pricing">
                      {plan.price === 0 ? "Start free" : `Choose ${plan.name}`}
                    </Link>
                  </Button>
                }
              />
            ))}
          </div>
        </section>

        <section className="overflow-hidden rounded-3xl bg-navy p-5 text-navy-foreground sm:p-12">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:items-center">
            <div>
              <ShieldCheck className="size-9 text-teal" />
              <h2 className="mt-4 text-[1.35rem] font-bold sm:text-4xl">
                Trust and safety come first
              </h2>
              <p className="mt-3 text-navy-foreground/75">
                Looking for work should never cost you money or put your information at risk.
              </p>
            </div>
            <ul className="grid gap-4 sm:grid-cols-2">
              {[
                {
                  icon: Building2,
                  title: "Employer verification",
                  body: "Business documents are checked and the status is shown on every listing.",
                },
                {
                  icon: ShieldCheck,
                  title: "Explainable trust indicators",
                  body: "See what has been confirmed about a company, not just a number.",
                },
                {
                  icon: UserCheck,
                  title: "Consent-based CV sharing",
                  body: "Your CV is shared only where you have agreed to it.",
                },
                {
                  icon: Sparkles,
                  title: "Easy reporting",
                  body: "Report fake jobs or payment demands from any listing.",
                },
              ].map((point) => (
                <li key={point.title} className="rounded-2xl bg-navy-foreground/5 p-5">
                  <point.icon className="size-5 text-teal" />
                  <h3 className="mt-3 text-base font-semibold">{point.title}</h3>
                  <p className="mt-1 text-sm text-navy-foreground/70">{point.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="mx-auto max-w-3xl">
          <SectionHeading
            eyebrow="FAQ"
            title="Common questions"
            action={
              <Button asChild variant="outline">
                <Link to="/faq">All questions</Link>
              </Button>
            }
          />
          <Accordion type="single" collapsible className="surface px-5">
            {FAQS.slice(0, 5).map((faq) => (
              <AccordionItem key={faq.q} value={faq.q}>
                <AccordionTrigger className="text-left">{faq.q}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">{faq.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>
      </div>
    </PublicLayout>
  );
}
