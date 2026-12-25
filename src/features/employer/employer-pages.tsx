import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Award, Briefcase, CalendarClock, ClipboardCheck, Star, UserCheck } from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { BarsChart, DonutChart, TrendChart } from "@/components/charts/charts";
import { IllustrativeNote, Pill, StatusBadge, VerifiedBadge } from "@/components/common/badges";
import { DataTable } from "@/components/common/data-table";
import { FilterSelect } from "@/components/common/filter-select";
import { DetailList, InitialsAvatar, PageHeader, Panel, StatCard, StatGrid } from "@/components/common/page";
import { MeterBar } from "@/components/common/progress-ring";
import { Async, LoadingRows } from "@/components/common/states";
import { TextAreaField, TextField } from "@/components/forms/fields";
import { Button } from "@/components/ui/button";
import { env } from "@/config/env";
import { BRAND } from "@/constants/brand";
import { CITIES, EDUCATION_LEVELS } from "@/constants/catalog";
import { RecentApplicantsPanel } from "@/features/recruitment/pipeline-pages";
import { q } from "@/hooks/queries";
import { notifyBackendNeeded } from "@/hooks/use-action";
import type { CandidateProfile } from "@/types";
import { formatDate, formatINR, formatSalaryRange } from "@/utils/format";

/** The demo employer account maps to this sample company. */
const EMPLOYER_COMPANY_ID = "co-1";
const stageCount = (all: CandidateProfile[], ...stages: CandidateProfile["stage"][]) => all.filter((c) => stages.includes(c.stage)).length;
const WEEKS = ["W1", "W2", "W3", "W4", "W5", "W6"].map((label, i) => ({ label, value: 14 + ((i * 9) % 23), secondary: 3 + ((i * 4) % 7) }));

export function EmployerOverviewPage() {
  const jobs = useQuery(q.jobs());
  const candidates = useQuery(q.candidates());
  const interviews = useQuery(q.interviews());
  const all = candidates.data ?? [];
  return (
    <div className="space-y-6">
      <PageHeader title="Employer Overview" description="Your open roles, applicants and hiring progress." actions={<Button asChild><Link to="/employer/post-job">Post a job</Link></Button>} />
      {env.useMocks && <IllustrativeNote />}
      <StatGrid className="lg:grid-cols-3 xl:grid-cols-6">
        <StatCard label="Active vacancies" value={jobs.data?.filter((j) => j.companyId === EMPLOYER_COMPANY_ID).length ?? "–"} icon={Briefcase} />
        <StatCard label="Total applications" value={all.length} icon={ClipboardCheck} tone="teal" />
        <StatCard label="Shortlisted candidates" value={stageCount(all, "Shortlisted")} icon={Star} />
        <StatCard label="Interviews" value={interviews.data?.filter((i) => i.status !== "Completed").length ?? "–"} icon={CalendarClock} tone="warning" />
        <StatCard label="Offers" value={stageCount(all, "Offer")} icon={Award} tone="success" />
        <StatCard label="Hires" value={stageCount(all, "Hired")} icon={UserCheck} tone="teal" />
      </StatGrid>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        {env.useMocks ? <Panel title="Applications and shortlists" description="Per week (sample)"><TrendChart data={WEEKS} label="Applications" secondaryLabel="Shortlisted" /></Panel> : <Panel title="Applications and shortlists" description="Open a job to review applicants."><p className="text-sm text-muted-foreground">Weekly hiring charts appear here after applications are recorded.</p></Panel>}
        <RecentApplicantsPanel />
      </div>
    </div>
  );
}

const companySchema = z.object({
  name: z.string().trim().min(2, "Enter the company name").max(100),
  website: z.string().trim().url("Enter a full web address, e.g. https://example.com").or(z.literal("")),
  about: z.string().trim().min(30, "Describe the company in at least 30 characters").max(1000),
});

export function CompanyProfilePage() {
  const company = useQuery(q.company(EMPLOYER_COMPANY_ID));
  const candidates = useQuery(q.candidates());
  return (
    <div className="space-y-6">
      <PageHeader title="Company Profile" description="What candidates see on your company page." actions={<Button asChild variant="outline"><Link to="/companies/$companyId" params={{ companyId: EMPLOYER_COMPANY_ID }}>View public page</Link></Button>} />
      <Async query={company} loading={<LoadingRows />}>
        {(c) => c && (
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
            <div className="space-y-6">
              <CompanyForm name={c.name} about={c.about} />
              <Panel title="Recruiter profiles" description="Team members who hire on behalf of the company">
                <ul className="divide-y divide-border">
                  {(candidates.data ?? []).slice(0, 3).map((p, i) => <li key={p.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-2.5"><InitialsAvatar initials={p.initials} className="size-9 rounded-full text-xs" /><span className="min-w-0"><span className="block truncate text-sm font-medium text-foreground">{p.name}</span><span className="block truncate text-xs text-muted-foreground">{["Talent acquisition lead", "HR executive", "Hiring manager"][i]}</span></span><Pill tone={i === 0 ? "info" : "neutral"}>{i === 0 ? "Admin" : "Recruiter"}</Pill></li>)}
                </ul>
                <Button variant="outline" size="sm" className="mt-3" onClick={() => notifyBackendNeeded("Inviting recruiters")}>Invite a recruiter</Button>
              </Panel>
            </div>
            <div className="space-y-6">
              <Panel title="Company details"><div className="mb-4"><VerifiedBadge verified={c.verified} label="Verified business" /></div><DetailList items={[["Industry", c.industry], ["Headquarters", c.city], ["Company size", c.size], ["Founded", c.founded]]} /></Panel>
              <Panel title="Trust indicators" description="Shown to candidates on your page"><ul className="space-y-2">{c.trust.map((t) => <li key={t.key} className="flex items-center justify-between gap-3 text-sm"><span className="text-foreground">{t.label}</span><StatusBadge status={t.status} /></li>)}</ul></Panel>
            </div>
          </div>
        )}
      </Async>
    </div>
  );
}

function CompanyForm({ name, about }: { name: string; about: string }) {
  const { register, handleSubmit, formState: { errors, isDirty } } = useForm({ resolver: zodResolver(companySchema), defaultValues: { name, website: "", about } });
  return (
    <Panel title="Public information">
      <form className="space-y-4" noValidate onSubmit={handleSubmit(() => notifyBackendNeeded("Saving the company profile"))}>
        <TextField label="Company name" error={errors.name?.message} {...register("name")} />
        <TextField label="Website" placeholder="https://" error={errors.website?.message} {...register("website")} />
        <TextAreaField label="About the company" rows={5} error={errors.about?.message} {...register("about")} />
        <Button type="submit" disabled={!isDirty}>Save changes</Button>
      </form>
    </Panel>
  );
}

const jobSchema = z.object({
  title: z.string().trim().min(4, "Enter a job title").max(100),
  type: z.string().min(1),
  mode: z.string().min(1),
  openings: z.coerce.number().int().min(1, "At least one opening").max(500),
  education: z.string().min(1, "Choose the minimum qualification"),
  experience: z.coerce.number().min(0).max(30),
  skills: z.string().trim().min(2, "List at least one skill"),
  city: z.string().min(1, "Choose a city"),
  salaryMin: z.coerce.number().min(60000, "Enter the annual salary in rupees"),
  salaryMax: z.coerce.number().min(60000, "Enter the annual salary in rupees"),
  description: z.string().trim().min(40, "Describe the role in at least 40 characters").max(3000),
}).refine((v) => v.salaryMax >= v.salaryMin, { path: ["salaryMax"], message: "Maximum salary must be at least the minimum" });
type JobForm = z.input<typeof jobSchema>;

const WIZARD: { title: string; fields: (keyof JobForm)[] }[] = [
  { title: "Role details", fields: ["title", "type", "mode", "openings"] },
  { title: "Requirements", fields: ["education", "experience", "skills"] },
  { title: "Pay and location", fields: ["city", "salaryMin", "salaryMax", "description"] },
  { title: "Review and publish", fields: [] },
];

export function PostJobPage() {
  const [step, setStep] = useState(0);
  const { register, control, trigger, getValues, formState: { errors } } = useForm<JobForm>({
    resolver: zodResolver(jobSchema), mode: "onTouched",
    defaultValues: { title: "", type: "Full-Time", mode: "On-site", openings: 1, education: "", experience: 0, skills: "", city: "", salaryMin: 300000, salaryMax: 450000, description: "" },
  });
  const next = async () => { if (await trigger(WIZARD[step]?.fields ?? [])) setStep((s) => s + 1); };
  const values = getValues();
  const select = (name: "type" | "mode" | "education" | "city", label: string, options: readonly string[]) => (
    <div><Controller control={control} name={name} render={({ field }) => <FilterSelect label={label} includeAll={false} value={field.value} options={options} onChange={field.onChange} />} />{errors[name] && <p role="alert" className="mt-1.5 text-xs text-destructive">{errors[name]?.message}</p>}</div>
  );
  return (
    <div className="space-y-5">
      <PageHeader title="Post a Job" description="Four short steps. You can review everything before publishing." demo={false} />
      <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {WIZARD.map((w, i) => <li key={w.title} className={`rounded-xl border p-3 text-sm ${i === step ? "border-primary bg-accent text-accent-foreground" : i < step ? "border-border text-foreground" : "border-border text-muted-foreground"}`}><span className="block text-xs">Step {i + 1}</span><span className="font-medium">{w.title}</span></li>)}
      </ol>
      <MeterBar value={((step + 1) / WIZARD.length) * 100} />
      <Panel title={WIZARD[step]?.title ?? ""}>
        <form className="space-y-4" noValidate onSubmit={(e) => e.preventDefault()}>
          {step === 0 && (<>
            <TextField label="Job title" error={errors.title?.message} {...register("title")} />
            <div className="grid gap-4 sm:grid-cols-3">{select("type", "Job type", ["Full-Time", "Part-Time", "Internship", "Apprenticeship", "Temporary", "Contract"])}{select("mode", "Work mode", ["On-site", "Hybrid", "Remote", "Work From Home"])}<TextField label="Openings" type="number" min={1} error={errors.openings?.message} {...register("openings")} /></div>
          </>)}
          {step === 1 && (<>
            <div className="grid gap-4 sm:grid-cols-2">{select("education", "Minimum qualification", EDUCATION_LEVELS)}<TextField label="Minimum experience (years)" type="number" min={0} error={errors.experience?.message} {...register("experience")} /></div>
            <TextField label="Skills" hint="Separate with commas" error={errors.skills?.message} {...register("skills")} />
          </>)}
          {step === 2 && (<>
            <div className="grid gap-4 sm:grid-cols-3">{select("city", "City", CITIES)}<TextField label="Minimum annual salary (₹)" type="number" error={errors.salaryMin?.message} {...register("salaryMin")} /><TextField label="Maximum annual salary (₹)" type="number" error={errors.salaryMax?.message} {...register("salaryMax")} /></div>
            <TextAreaField label="Job description" rows={6} error={errors.description?.message} {...register("description")} />
          </>)}
          {step === 3 && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-border p-5">
                <p className="text-lg font-semibold text-foreground">{values.title}</p>
                <div className="mt-2 flex flex-wrap gap-1.5"><Pill>{values.type}</Pill><Pill>{values.mode}</Pill><Pill tone="info">{values.city}</Pill></div>
                <div className="mt-4"><DetailList items={[["Salary", formatSalaryRange(Number(values.salaryMin), Number(values.salaryMax))], ["Openings", String(values.openings)], ["Qualification", values.education], ["Experience", `${String(values.experience)}+ yrs`], ["Skills", values.skills]]} /></div>
                <p className="mt-4 text-sm text-muted-foreground">{values.description}</p>
              </div>
              {env.useMocks ? <IllustrativeNote>Publishing needs the backend. The listing is not saved in this preview.</IllustrativeNote> : <p className="text-sm text-muted-foreground">Publishing a job from this form is not available yet. Email {BRAND.supportEmail} if you need a listing added.</p>}
            </div>
          )}
        </form>
      </Panel>
      <div className="flex justify-between gap-3">
        <Button variant="outline" disabled={step === 0} onClick={() => setStep((s) => s - 1)}>Back</Button>
        {step < WIZARD.length - 1 ? <Button onClick={() => void next()}>Continue</Button> : <Button onClick={() => notifyBackendNeeded("Publishing jobs")}>Publish job</Button>}
      </div>
    </div>
  );
}

export function ManageJobsPage() {
  const jobs = useQuery(q.jobs());
  const [closed, setClosed] = useState<string[]>([]);
  return (
    <div className="space-y-5">
      <PageHeader title="Manage Jobs" description="Your postings and how they are performing." actions={<Button asChild><Link to="/employer/post-job">Post a job</Link></Button>} />
      <Async query={jobs} loading={<LoadingRows />}>
        {(all) => (
          <DataTable rows={all.filter((j) => ["co-1", "co-6", "co-9"].includes(j.companyId))} searchPlaceholder="Search your jobs" columns={[
            { key: "title", label: "Job", value: (j) => j.title, render: (j) => <Link to="/jobs/$jobId" params={{ jobId: j.id }} className="font-medium text-foreground hover:text-primary">{j.title}</Link> },
            { key: "city", label: "City", value: (j) => j.city, filterable: true, hideOnMobile: true },
            { key: "type", label: "Type", value: (j) => j.type, filterable: true, hideOnMobile: true },
            { key: "applicants", label: "Applicants", value: (j) => j.openings * 7 + 3, hideOnMobile: true },
            { key: "deadline", label: "Deadline", value: (j) => j.deadline, render: (j) => formatDate(j.deadline), hideOnMobile: true },
            { key: "status", label: "Status", value: (j) => (closed.includes(j.id) ? "Closed" : "Active"), render: (j) => <StatusBadge status={closed.includes(j.id) ? "Closed" : "Active"} />, filterable: true },
            { key: "action", label: "Action", value: () => "", render: (j) => <Button size="sm" variant="outline" onClick={() => setClosed((c) => (c.includes(j.id) ? c.filter((id) => id !== j.id) : [...c, j.id]))}>{closed.includes(j.id) ? "Reopen" : "Close"}</Button> },
          ]} />
        )}
      </Async>
    </div>
  );
}

export function EmployerGigsPage() {
  const tasks = useQuery(q.publisherTasks());
  return (
    <div className="space-y-5">
      <PageHeader title="Gigs & Tasks" description="Short tasks and temporary work your company has published." actions={<Button asChild><Link to="/publisher/create">Create a task or gig</Link></Button>} />
      <Async query={tasks} loading={<LoadingRows />}>
        {(all) => (
          <DataTable rows={all} searchPlaceholder="Search tasks" columns={[
            { key: "title", label: "Task", value: (t) => t.title },
            { key: "category", label: "Category", value: (t) => t.category, hideOnMobile: true },
            { key: "workers", label: "Workers", value: (t) => t.workersAssigned, render: (t) => `${t.workersAssigned} / ${t.workersNeeded}`, hideOnMobile: true },
            { key: "budget", label: "Budget", value: (t) => t.budget, render: (t) => formatINR(t.budget), hideOnMobile: true },
            { key: "status", label: "Status", value: (t) => t.status, render: (t) => <StatusBadge status={t.status} />, filterable: true },
          ]} />
        )}
      </Async>
    </div>
  );
}

const EMPLOYER_INVOICES = [
  { id: "EMP-DEMO-104", item: "Featured job listing × 2", amount: 1998, date: "2026-12-04", status: "Paid" },
  { id: "EMP-DEMO-097", item: "Job posting pack (10)", amount: 4999, date: "2026-11-02", status: "Paid" },
  { id: "EMP-DEMO-081", item: "Gig budget top-up", amount: 10000, date: "2026-10-11", status: "Paid" },
];

export function BillingPage() {
  if (!env.useMocks) {
    return (
      <div className="space-y-6">
        <PageHeader title="Billing" description="Hiring credits, gig budget and invoices." />
        <Panel title="Employer billing">
          <p className="text-sm text-muted-foreground">
            Employer billing is not available in the app yet. NearKaam is free for job seekers, and
            membership plans are not on sale. Email {BRAND.supportEmail} for employer billing
            questions.
          </p>
        </Panel>
      </div>
    );
  }
  return (
    <div className="space-y-6">
      <PageHeader title="Billing" description="Hiring credits, gig budget and invoices." />
      <IllustrativeNote>Sample billing figures. Employer pricing has not been defined yet.</IllustrativeNote>
      <StatGrid className="lg:grid-cols-3">
        <StatCard label="Job posting credits left" value={6} hint="of 10 in current pack" />
        <StatCard label="Gig budget balance" value={formatINR(7400)} tone="teal" />
        <StatCard label="Spent this month" value={formatINR(1998)} tone="warning" />
      </StatGrid>
      <Panel title="Invoices" action={<Button variant="outline" size="sm" onClick={() => notifyBackendNeeded("Buying credits")}>Buy credits</Button>}>
        <DataTable rows={EMPLOYER_INVOICES} pageSize={5} searchPlaceholder="Search invoices" columns={[
          { key: "id", label: "Invoice", value: (i) => i.id },
          { key: "item", label: "Item", value: (i) => i.item, hideOnMobile: true },
          { key: "date", label: "Date", value: (i) => i.date, render: (i) => formatDate(i.date), hideOnMobile: true },
          { key: "amount", label: "Amount", value: (i) => i.amount, render: (i) => formatINR(i.amount) },
          { key: "status", label: "Status", value: (i) => i.status, render: (i) => <StatusBadge status={i.status} /> },
        ]} />
      </Panel>
    </div>
  );
}

export function EmployerAnalyticsPage() {
  const candidates = useQuery(q.candidates());
  return (
    <div className="space-y-6">
      <PageHeader title="Analytics" description="How your hiring is performing." />
      {env.useMocks && <IllustrativeNote />}
      <div className="grid gap-6 lg:grid-cols-2">
        {env.useMocks ? <Panel title="Applications per week"><BarsChart data={WEEKS} label="Applications" secondaryLabel="Shortlisted" /></Panel> : <Panel title="Applications per week"><p className="text-sm text-muted-foreground">Weekly application charts appear after candidates apply.</p></Panel>}
        <Panel title="Candidates by stage">
          <Async query={candidates} loading={<LoadingRows count={4} />}>{(all) => <DonutChart data={(["New", "Screening", "Shortlisted", "Interview", "Offer", "Hired", "Rejected"] as const).map((s) => ({ label: s, value: stageCount(all, s) })).filter((p) => p.value > 0)} />}</Async>
        </Panel>
        <Panel title="Where applicants come from"><DonutChart data={[{ label: "Job search", value: 46 }, { label: "AI Job Agent", value: 21 }, { label: "Referrals", value: 14 }, { label: "Consultancies", value: 11 }, { label: "Community", value: 8 }]} /></Panel>
        <Panel title="Days to hire by role"><BarsChart data={[{ label: "Support", value: 12 }, { label: "Sales", value: 18 }, { label: "Accounts", value: 21 }, { label: "Engineering", value: 34 }]} label="Days" /></Panel>
      </div>
    </div>
  );
}
