import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { AlertTriangle, Handshake, Plus, Search, Users } from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { DemoBadge, Pill, StatusBadge, VerifiedBadge } from "@/components/common/badges";
import { FilterSelect } from "@/components/common/filter-select";
import { DetailList, PageHeader, Panel } from "@/components/common/page";
import { Pager } from "@/components/common/pager";
import { Async, EmptyState } from "@/components/common/states";
import { TextAreaField, TextField } from "@/components/forms/fields";
import { Button } from "@/components/ui/button";
import { env } from "@/config/env";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CITIES } from "@/constants/catalog";
import { q } from "@/hooks/queries";
import { useAction } from "@/hooks/use-action";
import { paginate } from "@/hooks/use-pagination";
import { services } from "@/services";
import type { Opportunity, OpportunityKind } from "@/types";
import { ALL } from "@/utils/filters";
import { formatDate, formatRelative } from "@/utils/format";
import { isPrivateHeadline, isPrivateOnly, LISTING_POLICY_MESSAGE } from "@/utils/listing-policy";

const KINDS: OpportunityKind[] = ["Employee Referral", "Local Hiring", "Temporary Job", "Part-Time", "Freelance", "Paid Internship"];

function TransferWarning() {
  return (
    <div role="note" className="flex gap-3 rounded-xl border border-warning/30 bg-warning/10 p-4 text-sm text-warning">
      <AlertTriangle className="mt-0.5 size-5 shrink-0" />
      <p><span className="font-semibold">Job offers are not automatically transferable.</span> Sharing an opening or referral does not guarantee a job. The employer reviews every interested candidate and their approval is required.</p>
    </div>
  );
}

const shareSchema = z.object({
  title: z.string().trim().min(4, "Give the opportunity a clear title").max(100).refine(isPrivateHeadline, LISTING_POLICY_MESSAGE),
  kind: z.enum(["Employee Referral", "Local Hiring", "Temporary Job", "Part-Time", "Freelance", "Paid Internship"]),
  company: z.string().trim().min(2, "Enter the employer's name").max(100).refine(isPrivateHeadline, LISTING_POLICY_MESSAGE),
  city: z.string().min(1, "Choose a city"),
  pay: z.string().trim().min(2, "Enter the pay or stipend").max(60),
  description: z.string().trim().min(20, "Describe the opportunity in at least 20 characters").max(800).refine(isPrivateOnly, LISTING_POLICY_MESSAGE),
});

function ShareOpportunityDialog() {
  const [open, setOpen] = useState(false);
  const { register, control, handleSubmit, reset, formState: { errors } } = useForm({ resolver: zodResolver(shareSchema), defaultValues: { title: "", kind: "Local Hiring" as OpportunityKind, company: "", city: "", pay: "", description: "" } });
  const share = useAction(services.opportunities.share, { invalidate: ["opportunities"], success: "Opportunity shared for review", onDone: () => { setOpen(false); reset(); } });
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button><Plus />Share an opportunity</Button></DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader><DialogTitle>Share an opportunity</DialogTitle><DialogDescription>Only private-sector openings are allowed. Posts are reviewed, and the employer must authorise referrals before candidates are contacted.</DialogDescription></DialogHeader>
        <form id="share-form" className="space-y-4" noValidate onSubmit={handleSubmit((values) => share.mutate(values))}>
          <TextField label="Title" error={errors.title?.message} {...register("title")} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Controller control={control} name="kind" render={({ field }) => <FilterSelect label="Category" includeAll={false} value={field.value} options={KINDS} onChange={field.onChange} />} />
            <div>
              <Controller control={control} name="city" render={({ field }) => <FilterSelect label="City" includeAll={false} value={field.value} options={CITIES} onChange={field.onChange} />} />
              {errors.city && <p role="alert" className="mt-1.5 text-xs text-destructive">{errors.city.message}</p>}
            </div>
          </div>
          <TextField label="Employer" error={errors.company?.message} {...register("company")} />
          <TextField label="Pay or stipend" placeholder="e.g. ₹18,000 / month" error={errors.pay?.message} {...register("pay")} />
          <TextAreaField label="Description" rows={4} error={errors.description?.message} {...register("description")} />
        </form>
        <DialogFooter><Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button><Button type="submit" form="share-form" disabled={share.isPending}>Share</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function OpportunityCard({ opportunity }: { opportunity: Opportunity }) {
  return (
    <article className="surface flex flex-col gap-3 p-5">
      <div className="flex flex-wrap gap-1.5"><Pill tone="brand">{opportunity.kind}</Pill><VerifiedBadge verified={opportunity.verified} /><StatusBadge status={opportunity.status} /></div>
      <h3 className="text-base font-semibold text-foreground"><Link to="/candidate/opportunities/$opportunityId" params={{ opportunityId: opportunity.id }} className="hover:text-primary">{opportunity.title}</Link></h3>
      <p className="text-sm text-muted-foreground">{opportunity.company} · {opportunity.city} · {opportunity.pay}</p>
      <p className="line-clamp-2 text-sm text-muted-foreground">{opportunity.description}</p>
      <div className="mt-auto flex items-center justify-between gap-3 border-t border-border pt-3 text-xs text-muted-foreground">
        <span>Shared by {opportunity.sharedBy} · {formatRelative(opportunity.postedOn)}</span>
        <span className="inline-flex items-center gap-1"><Users className="size-3.5" />{opportunity.interested}</span>
      </div>
      {opportunity.myInterest && <p className="text-xs">Your interest: <StatusBadge status={opportunity.myInterest} /></p>}
    </article>
  );
}

/** Opportunity Exchange + Open Opportunity Marketplace: one feed, split by category tabs. */
export function OpportunitiesPage() {
  const opportunities = useQuery(q.opportunities());
  const [kind, setKind] = useState(ALL);
  const [city, setCity] = useState(ALL);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const reset = <T,>(setter: (value: T) => void) => (value: T) => { setter(value); setPage(1); };
  return (
    <div className="space-y-5">
      <PageHeader title="Opportunity Exchange" description="Referrals, local vacancies and short-term work shared by members and employers." actions={<ShareOpportunityDialog />} />
      <TransferWarning />
      <Tabs value={kind} onValueChange={reset(setKind)}>
        <TabsList className="no-scrollbar h-auto max-w-full justify-start overflow-x-auto"><TabsTrigger value={ALL}>All</TabsTrigger>{KINDS.map((k) => <TabsTrigger key={k} value={k}>{k}</TabsTrigger>)}</TabsList>
      </Tabs>
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_14rem] sm:items-end">
        <div className="relative"><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input aria-label="Search opportunities" placeholder="Search by title or employer" className="bg-card pl-9" value={query} onChange={(e) => reset(setQuery)(e.target.value)} /></div>
        <FilterSelect label="City" value={city} options={CITIES} onChange={reset(setCity)} />
      </div>
      <Async query={opportunities}>
        {(all) => {
          const term = query.trim().toLowerCase();
          const visible = all.filter((o) => (kind === ALL || o.kind === kind) && (city === ALL || o.city === city) && (term === "" || `${o.title} ${o.company}`.toLowerCase().includes(term)));
          const paged = paginate(visible, page, 9);
          return visible.length === 0 ? <EmptyState icon={Handshake} title="No opportunities match" description="Try another category or city, or share one yourself." /> : (
            <>
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{paged.items.map((o) => <OpportunityCard key={o.id} opportunity={o} />)}</div>
              <Pager page={paged.current} pageCount={paged.pageCount} onChange={setPage} />
            </>
          );
        }}
      </Async>
    </div>
  );
}

const INTEREST_STEPS = ["Interest sent", "Employer reviewing", "Shortlisted"];

export function OpportunityDetailPage({ opportunityId }: { opportunityId: string }) {
  const opportunity = useQuery(q.opportunity(opportunityId));
  const interests = useQuery({ ...q.opportunityInterests(opportunityId), enabled: Boolean(opportunity.data?.mine) });
  const interest = useAction(services.opportunities.expressInterest, { invalidate: ["opportunities"], success: "Interest sent to the employer" });
  const setStatus = useAction(services.opportunities.setInterestStatus, { invalidate: ["opportunities"], success: "Interest updated" });
  return (
    <div className="space-y-5">
      <Link to="/candidate/opportunities" className="text-sm text-muted-foreground hover:text-foreground">← Back to Opportunity Exchange</Link>
      <Async query={opportunity} isEmpty={(o) => o === null} empty={<EmptyState title="Opportunity not found" />}>
        {(o) => o && (
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
            <div className="min-w-0 space-y-5">
              <section className="surface p-6">
                <div className="flex flex-wrap gap-1.5"><Pill tone="brand">{o.kind}</Pill><VerifiedBadge verified={o.verified} /><StatusBadge status={o.status} />{env.useMocks && <DemoBadge label="Sample" />}</div>
                <h1 className="mt-3 text-2xl font-bold text-foreground">{o.title}</h1>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{o.description}</p>
                <div className="mt-5"><DetailList items={[["Employer", o.company], ["City", o.city], ["Pay", o.pay], ["Shared by", o.sharedBy], ["Posted", formatDate(o.postedOn)], ["Employer authorisation", o.employerAuthorized ? "Authorised by employer" : "Awaiting employer authorisation"]]} /></div>
              </section>
              <TransferWarning />
              <Panel title="Candidate interest" description="Only the person who shared this post sees who expressed interest.">
                <p className="flex items-center gap-2 text-sm text-muted-foreground"><Users className="size-4" />{o.interested} candidates have expressed interest{env.useMocks ? " (sample figure)" : ""}</p>
                {o.mine && (
                  <ul className="mt-4 space-y-2">
                    {(interests.data ?? []).map((item) => (
                      <li key={item.id} className="rounded-xl border border-border p-3 text-sm">
                        <p className="font-medium text-foreground">{item.name}</p>
                        <p className="text-muted-foreground">{item.headline} · {item.city} · {item.phone}</p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {(["Employer reviewing", "Shortlisted", "Not selected"] as const).map((status) => (
                            <Button key={status} size="sm" variant="outline" disabled={setStatus.isPending} onClick={() => setStatus.mutate({ id: o.id, interestId: item.id, status })}>{status}</Button>
                          ))}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </Panel>
            </div>
            <aside className="space-y-4">
              <section className="surface space-y-4 p-5">
                <h2 className="text-sm font-semibold text-foreground">Your status</h2>
                {o.myInterest ? (
                  <>
                    <ol className="space-y-2">
                      {INTEREST_STEPS.map((step, i) => {
                        const reached = INTEREST_STEPS.indexOf(o.myInterest ?? "") >= i;
                        return <li key={step} className="flex items-center gap-2 text-sm"><span className={`size-2.5 rounded-full ${reached ? "bg-primary" : "bg-muted"}`} /><span className={reached ? "font-medium text-foreground" : "text-muted-foreground"}>{step}</span></li>;
                      })}
                    </ol>
                    <StatusBadge status={o.myInterest} />
                  </>
                ) : (
                  <>
                    <p className="text-sm text-muted-foreground">Let the employer know you're interested. They decide who to contact.</p>
                    <Button className="w-full" disabled={o.status === "Closed" || interest.isPending} onClick={() => interest.mutate(o.id)}>{o.status === "Closed" ? "Closed" : "Express interest"}</Button>
                  </>
                )}
              </section>
            </aside>
          </div>
        )}
      </Async>
    </div>
  );
}
