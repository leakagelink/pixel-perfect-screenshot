import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { Award, Briefcase, CalendarClock, ClipboardCheck, Star, UserCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { DonutChart } from "@/components/charts/charts";
import { IllustrativeNote, Pill, StatusBadge, VerifiedBadge } from "@/components/common/badges";
import { DataTable } from "@/components/common/data-table";
import { FilterSelect } from "@/components/common/filter-select";
import { DetailList, PageHeader, Panel, StatCard, StatGrid } from "@/components/common/page";
import { MeterBar } from "@/components/common/progress-ring";
import { Async, EmptyState, LoadingRows } from "@/components/common/states";
import { TextAreaField, TextField } from "@/components/forms/fields";
import { Button } from "@/components/ui/button";
import { env } from "@/config/env";
import { BRAND } from "@/constants/brand";
import { CITIES, EDUCATION_LEVELS } from "@/constants/catalog";
import { RecentApplicantsPanel } from "@/features/recruitment/pipeline-pages";
import { q } from "@/hooks/queries";
import { useAction } from "@/hooks/use-action";
import { services } from "@/services";
import type { CandidateProfile, JobType, WorkMode } from "@/types";
import { formatDate, formatINR, formatSalaryRange } from "@/utils/format";
import { isPrivateHeadline, isPrivateOnly, LISTING_POLICY_MESSAGE } from "@/utils/listing-policy";

const stageCount = (all: CandidateProfile[], ...stages: CandidateProfile["stage"][]) => all.filter((c) => stages.includes(c.stage)).length;

export function EmployerOverviewPage() {
  const jobs = useQuery(q.employerJobs());
  const candidates = useQuery(q.candidates());
  const interviews = useQuery(q.recruiterInterviews());
  const all = candidates.data ?? [];
  return (
    <div className="space-y-6">
      <PageHeader title="Employer Overview" description="Your open roles, applicants and hiring progress." actions={<Button asChild><Link to="/employer/post-job">Post a job</Link></Button>} />
      {env.useMocks && <IllustrativeNote />}
      <StatGrid className="lg:grid-cols-3 xl:grid-cols-6">
        <StatCard label="Active vacancies" value={jobs.data?.filter((j) => j.status === "Active").length ?? "–"} icon={Briefcase} />
        <StatCard label="Total applications" value={all.length} icon={ClipboardCheck} tone="teal" />
        <StatCard label="Shortlisted candidates" value={stageCount(all, "Shortlisted")} icon={Star} />
        <StatCard label="Interviews" value={interviews.data?.filter((i) => i.status !== "Completed").length ?? "–"} icon={CalendarClock} tone="warning" />
        <StatCard label="Offers" value={stageCount(all, "Offer")} icon={Award} tone="success" />
        <StatCard label="Hires" value={stageCount(all, "Hired")} icon={UserCheck} tone="teal" />
      </StatGrid>
      <RecentApplicantsPanel />
    </div>
  );
}

const companySchema = z.object({
  name: z.string().trim().min(2, "Enter the company name").max(100).refine(isPrivateHeadline, LISTING_POLICY_MESSAGE),
  industry: z.string().trim().min(2, "Enter the industry").max(80).refine(isPrivateHeadline, LISTING_POLICY_MESSAGE),
  city: z.string().min(1, "Choose a city"),
  size: z.string().trim().max(40),
  website: z.string().trim().url("Enter a full web address, e.g. https://example.com").or(z.literal("")).refine(isPrivateOnly, LISTING_POLICY_MESSAGE),
  about: z.string().trim().min(30, "Describe the company in at least 30 characters").max(1000).refine(isPrivateOnly, LISTING_POLICY_MESSAGE),
});

export function CompanyProfilePage() {
  const company = useQuery(q.employerCompany());
  return (
    <div className="space-y-6">
      <PageHeader title="Company Profile" description="What candidates see on your company page." />
      <Async query={company} loading={<LoadingRows />}>
        {(c) => (
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
            <CompanyForm initial={c} />
            <div className="space-y-6">
              {c ? (
                <>
                  <Panel title="Company details">
                    <div className="mb-4"><VerifiedBadge verified={c.verification === "Verified"} label={c.verification === "Verified" ? "Verified business" : c.verification} /></div>
                    <DetailList items={[["Industry", c.industry], ["Headquarters", c.city], ["Company size", c.size || "—"], ["Website", c.website || "—"]]} />
                    {c.verification === "Verified" && <Button asChild variant="outline" className="mt-4"><Link to="/companies/$companyId" params={{ companyId: c.id }}>View public page</Link></Button>}
                  </Panel>
                </>
              ) : (
                <Panel title="Next step"><p className="text-sm text-muted-foreground">Save your company profile before posting a job. The NearKaam team reviews new companies before they appear as verified.</p></Panel>
              )}
            </div>
          </div>
        )}
      </Async>
    </div>
  );
}

function CompanyForm({ initial }: { initial: { name: string; industry: string; city: string; size: string; website: string; about: string } | null }) {
  const { register, control, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(companySchema),
    defaultValues: { name: initial?.name ?? "", industry: initial?.industry ?? "", city: initial?.city ?? "", size: initial?.size ?? "", website: initial?.website ?? "", about: initial?.about ?? "" },
  });
  useEffect(() => {
    if (initial) reset(initial);
  }, [initial, reset]);
  const save = useAction(services.employer.saveCompany, { invalidate: ["employer"], success: "Company profile saved" });
  return (
    <Panel title="Public information">
      <form className="space-y-4" noValidate onSubmit={handleSubmit((values) => save.mutate(values))}>
        <TextField label="Company name" error={errors.name?.message} {...register("name")} />
        <TextField label="Industry" error={errors.industry?.message} {...register("industry")} />
        <Controller control={control} name="city" render={({ field }) => <FilterSelect label="City" includeAll={false} value={field.value} options={CITIES} onChange={field.onChange} />} />
        {errors.city && <p role="alert" className="text-xs text-destructive">{errors.city.message}</p>}
        <TextField label="Company size" hint="For example 11-50" error={errors.size?.message} {...register("size")} />
        <TextField label="Website" placeholder="https://" error={errors.website?.message} {...register("website")} />
        <TextAreaField label="About the company" rows={5} error={errors.about?.message} {...register("about")} />
        <Button type="submit" disabled={save.isPending}>Save changes</Button>
      </form>
    </Panel>
  );
}

const jobSchema = z.object({
  title: z.string().trim().min(4, "Enter a job title").max(100).refine(isPrivateHeadline, LISTING_POLICY_MESSAGE),
  type: z.string().min(1),
  mode: z.string().min(1),
  openings: z.coerce.number().int().min(1, "At least one opening").max(500),
  education: z.string().min(1, "Choose the minimum qualification"),
  experience: z.coerce.number().min(0).max(30),
  skills: z.string().trim().min(2, "List at least one skill").refine(isPrivateOnly, LISTING_POLICY_MESSAGE),
  city: z.string().min(1, "Choose a city"),
  salaryMin: z.coerce.number().min(60000, "Enter the annual salary in rupees"),
  salaryMax: z.coerce.number().min(60000, "Enter the annual salary in rupees"),
  description: z.string().trim().min(40, "Describe the role in at least 40 characters").max(3000).refine(isPrivateOnly, LISTING_POLICY_MESSAGE),
}).refine((v) => v.salaryMax >= v.salaryMin, { path: ["salaryMax"], message: "Maximum salary must be at least the minimum" });
type JobForm = z.input<typeof jobSchema>;

const WIZARD: { title: string; fields: (keyof JobForm)[] }[] = [
  { title: "Role details", fields: ["title", "type", "mode", "openings"] },
  { title: "Requirements", fields: ["education", "experience", "skills"] },
  { title: "Pay and location", fields: ["city", "salaryMin", "salaryMax", "description"] },
  { title: "Review and publish", fields: [] },
];

export function PostJobPage() {
  const navigate = useNavigate();
  const company = useQuery(q.employerCompany());
  const [step, setStep] = useState(0);
  const { register, control, trigger, getValues, formState: { errors } } = useForm<JobForm>({
    resolver: zodResolver(jobSchema), mode: "onTouched",
    defaultValues: { title: "", type: "Full-Time", mode: "On-site", openings: 1, education: "", experience: 0, skills: "", city: "", salaryMin: 300000, salaryMax: 450000, description: "" },
  });
  const create = useAction(services.employer.createJob, { invalidate: ["employer", "jobs"], success: "Job sent for review", onDone: () => void navigate({ to: "/employer/jobs" }) });
  const next = async () => { if (await trigger(WIZARD[step]?.fields ?? [])) setStep((s) => s + 1); };
  const values = getValues();
  const select = (name: "type" | "mode" | "education" | "city", label: string, options: readonly string[]) => (
    <div><Controller control={control} name={name} render={({ field }) => <FilterSelect label={label} includeAll={false} value={field.value} options={options} onChange={field.onChange} />} />{errors[name] && <p role="alert" className="mt-1.5 text-xs text-destructive">{errors[name]?.message}</p>}</div>
  );
  const publish = () => {
    const parsed = jobSchema.parse(getValues());
    create.mutate({
      title: parsed.title,
      type: parsed.type as JobType,
      mode: parsed.mode as WorkMode,
      openings: parsed.openings,
      education: parsed.education,
      experienceMin: parsed.experience,
      skills: parsed.skills.split(",").map((item) => item.trim()).filter(Boolean),
      city: parsed.city,
      salaryMin: parsed.salaryMin,
      salaryMax: parsed.salaryMax,
      description: parsed.description,
    });
  };
  if (company.data === null) {
    return (
      <div className="space-y-5">
        <PageHeader title="Post a Job" description="Save your company profile first." />
        <EmptyState title="Company profile needed" description="Candidates see your company name on every job." action={<Button asChild><Link to="/employer/company">Open company profile</Link></Button>} />
      </div>
    );
  }
  return (
    <div className="space-y-5">
      <PageHeader title="Post a Job" description="Four short steps. Only private-sector jobs can be posted. Jobs go live after review." demo={false} />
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
              <p className="text-sm text-muted-foreground">The NearKaam team reviews new jobs before candidates can see them.</p>
            </div>
          )}
        </form>
      </Panel>
      <div className="flex justify-between gap-3">
        <Button variant="outline" disabled={step === 0} onClick={() => setStep((s) => s - 1)}>Back</Button>
        {step < WIZARD.length - 1 ? <Button onClick={() => void next()}>Continue</Button> : <Button disabled={create.isPending} onClick={publish}>Submit for review</Button>}
      </div>
    </div>
  );
}

export function ManageJobsPage() {
  const jobs = useQuery(q.employerJobs());
  const toggle = useAction(services.employer.setJobOpen, { invalidate: ["employer", "jobs"], success: "Job updated" });
  return (
    <div className="space-y-5">
      <PageHeader title="Manage Jobs" description="Your postings and how they are performing." actions={<Button asChild><Link to="/employer/post-job">Post a job</Link></Button>} />
      <Async query={jobs} loading={<LoadingRows />}>
        {(all) => all.length === 0 ? <EmptyState title="No jobs yet" action={<Button asChild><Link to="/employer/post-job">Post a job</Link></Button>} /> : (
          <DataTable rows={all} searchPlaceholder="Search your jobs" columns={[
            { key: "title", label: "Job", value: (j) => j.title, render: (j) => <Link to="/jobs/$jobId" params={{ jobId: j.id }} className="font-medium text-foreground hover:text-primary">{j.title}</Link> },
            { key: "city", label: "City", value: (j) => j.city, filterable: true, hideOnMobile: true },
            { key: "type", label: "Type", value: (j) => j.type, filterable: true, hideOnMobile: true },
            { key: "applicants", label: "Applicants", value: (j) => j.applicants, hideOnMobile: true },
            { key: "deadline", label: "Deadline", value: (j) => j.deadline, render: (j) => formatDate(j.deadline), hideOnMobile: true },
            { key: "status", label: "Status", value: (j) => j.status, render: (j) => <StatusBadge status={j.status} />, filterable: true },
            { key: "action", label: "Action", value: () => "", render: (j) => j.status === "Rejected" ? "—" : <Button size="sm" variant="outline" disabled={toggle.isPending} onClick={() => toggle.mutate({ id: j.id, open: j.status !== "Active" })}>{j.status === "Active" ? "Close" : "Reopen"}</Button> },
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

export function BillingPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Billing" description="Employer billing is not offered in the app." />
      <Panel title="Employer billing">
        <p className="text-sm text-muted-foreground">
          Job posting is free while NearKaam is free for job seekers. Email {BRAND.supportEmail} if you need help with a listing.
        </p>
      </Panel>
    </div>
  );
}

export function EmployerAnalyticsPage() {
  const candidates = useQuery(q.candidates());
  const jobs = useQuery(q.employerJobs());
  return (
    <div className="space-y-6">
      <PageHeader title="Analytics" description="How your hiring is performing." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Jobs by status">
          <Async query={jobs} loading={<LoadingRows count={4} />}>
            {(all) => <DonutChart data={(["Under review", "Active", "Closed", "Expired", "Rejected"] as const).map((status) => ({ label: status, value: all.filter((job) => job.status === status).length })).filter((point) => point.value > 0)} />}
          </Async>
        </Panel>
        <Panel title="Candidates by stage">
          <Async query={candidates} loading={<LoadingRows count={4} />}>{(all) => <DonutChart data={(["New", "Screening", "Shortlisted", "Interview", "Offer", "Hired", "Rejected"] as const).map((s) => ({ label: s, value: stageCount(all, s) })).filter((p) => p.value > 0)} />}</Async>
        </Panel>
      </div>
    </div>
  );
}
