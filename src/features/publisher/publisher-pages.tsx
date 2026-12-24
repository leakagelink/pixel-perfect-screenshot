import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { CircleCheck, ClipboardCheck, ClipboardList, FileText, Flag, Hourglass, Users, Zap } from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { BarsChart } from "@/components/charts/charts";
import { IllustrativeNote, StatusBadge } from "@/components/common/badges";
import { DataTable } from "@/components/common/data-table";
import { FilterSelect } from "@/components/common/filter-select";
import { DetailList, PageHeader, Panel, StatCard, StatGrid } from "@/components/common/page";
import { MeterBar } from "@/components/common/progress-ring";
import { Async, EmptyState, LoadingRows } from "@/components/common/states";
import { TextAreaField, TextField } from "@/components/forms/fields";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { env } from "@/config/env";
import { GIG_CATEGORIES, GIG_GROUPS } from "@/constants/catalog";
import { DEMO_TODAY } from "@/constants/brand";
import { q } from "@/hooks/queries";
import { useAction } from "@/hooks/use-action";
import { services } from "@/services";
import type { PublisherTask, Submission } from "@/types";
import { formatDate, formatINR } from "@/utils/format";

const utilisation = (tasks: PublisherTask[]): number => {
  const budget = tasks.reduce((sum, t) => sum + t.budget, 0);
  return budget === 0 ? 0 : Math.round((tasks.reduce((sum, t) => sum + t.spent, 0) / budget) * 100);
};

export function PublisherOverviewPage() {
  const tasks = useQuery(q.publisherTasks());
  const submissions = useQuery(q.submissions());
  const all = tasks.data ?? [];
  const subs = submissions.data ?? [];
  return (
    <div className="space-y-6">
      <PageHeader title="Task Publisher Overview" description="Your published tasks, workers and budget." actions={<Button asChild><Link to="/publisher/create">Create a task or gig</Link></Button>} />
      {env.useMocks && <IllustrativeNote />}
      <StatGrid>
        <StatCard label="Published tasks" value={all.length} icon={ClipboardList} />
        <StatCard label="Active tasks" value={all.filter((t) => t.status === "Active").length} icon={Zap} tone="teal" />
        <StatCard label="Assigned workers" value={all.reduce((s, t) => s + t.workersAssigned, 0)} icon={Users} />
        <StatCard label="Submitted work" value={subs.length} icon={FileText} tone="teal" />
        <StatCard label="Pending reviews" value={subs.filter((s) => s.status === "Pending").length} icon={Hourglass} tone="warning" />
        <StatCard label="Approved tasks" value={subs.filter((s) => s.status === "Approved").length} icon={CircleCheck} tone="success" />
        <StatCard label="Budget utilization" value={`${utilisation(all)}%`} icon={ClipboardCheck} />
        <StatCard label="Open disputes" value={subs.filter((s) => s.status === "Disputed").length} icon={Flag} tone="warning" />
      </StatGrid>
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Budget utilization by task" description="Spent so far (₹)">
          <Async query={tasks} loading={<LoadingRows count={4} />}>{(list) => <BarsChart data={list.slice(0, 6).map((t) => ({ label: t.category.split(" ")[0] ?? t.category, value: t.spent, secondary: t.budget }))} label="Spent" secondaryLabel="Budget" />}</Async>
        </Panel>
        <Panel title="Waiting for your review" action={<Button asChild variant="ghost" size="sm"><Link to="/publisher/submissions">Review all</Link></Button>}>
          <Async query={submissions} loading={<LoadingRows count={4} />}>
            {(list) => <ul className="divide-y divide-border">{list.filter((s) => s.status === "Pending").slice(0, 5).map((s) => <li key={s.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 py-2.5 text-sm"><span className="min-w-0"><span className="block truncate font-medium text-foreground">{s.worker}</span><span className="block truncate text-xs text-muted-foreground">{s.taskTitle}</span></span><span className="text-muted-foreground">{formatDate(s.submittedOn)}</span></li>)}</ul>}
          </Async>
        </Panel>
      </div>
    </div>
  );
}

const ALL_CATEGORIES = GIG_GROUPS.flatMap((g) => GIG_CATEGORIES[g]);
const taskSchema = z.object({
  title: z.string().trim().min(6, "Give the task a clear title").max(100),
  category: z.string().min(1, "Choose a category"),
  description: z.string().trim().min(30, "Describe the work in at least 30 characters").max(2000),
  budget: z.coerce.number().min(500, "Budget must be at least ₹500"),
  workersNeeded: z.coerce.number().int().min(1, "At least one worker").max(1000),
  deadline: z.string().refine((d) => d > DEMO_TODAY, "Choose a date after today"),
  requirements: z.string().trim().max(500),
});

export function CreateTaskPage() {
  const navigate = useNavigate();
  const [kind, setKind] = useState<"Microtask" | "Gig">("Microtask");
  const { register, control, handleSubmit, watch, formState: { errors } } = useForm({ resolver: zodResolver(taskSchema), defaultValues: { title: "", category: "", description: "", budget: 2000, workersNeeded: 10, deadline: "", requirements: "" } });
  const create = useAction(services.publisher.createTask, { invalidate: ["publisher"], success: "Task published", onDone: () => void navigate({ to: "/publisher/tasks" }) });
  const budget = Number(watch("budget")) || 0;
  const workers = Math.max(1, Number(watch("workersNeeded")) || 1);
  return (
    <div className="space-y-5">
      <PageHeader title="Create a Task or Gig" description="Define the work, budget, deadline and who can take it." demo={false} />
      <div className="flex gap-2" role="group" aria-label="What are you creating?">
        {(["Microtask", "Gig"] as const).map((k) => <Button key={k} variant={kind === k ? "default" : "outline"} aria-pressed={kind === k} onClick={() => setKind(k)}>{k === "Microtask" ? "Create a task" : "Create a gig"}</Button>)}
      </div>
      <form className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]" noValidate onSubmit={handleSubmit((values) => create.mutate(values))}>
        <Panel title={`${kind} details`}>
          <div className="space-y-4">
            <TextField label="Title" error={errors.title?.message} {...register("title")} />
            <div><Controller control={control} name="category" render={({ field }) => <FilterSelect label="Category" includeAll={false} value={field.value} options={kind === "Microtask" ? GIG_CATEGORIES.Microtasks : ALL_CATEGORIES.filter((c) => !GIG_CATEGORIES.Microtasks.includes(c))} onChange={field.onChange} />} />{errors.category && <p role="alert" className="mt-1.5 text-xs text-destructive">{errors.category.message}</p>}</div>
            <TextAreaField label="Description and instructions" rows={6} error={errors.description?.message} {...register("description")} />
            <TextAreaField label="Worker requirements" rows={3} hint="For example: smartphone, Hindi typing, based in Indore" error={errors.requirements?.message} {...register("requirements")} />
          </div>
        </Panel>
        <div className="space-y-6">
          <Panel title="Budget and deadline">
            <div className="space-y-4">
              <TextField label="Total budget (₹)" type="number" error={errors.budget?.message} {...register("budget")} />
              <TextField label="Workers needed" type="number" error={errors.workersNeeded?.message} {...register("workersNeeded")} />
              <TextField label="Deadline" type="date" error={errors.deadline?.message} {...register("deadline")} />
            </div>
          </Panel>
          <Panel title="Summary">
            <DetailList items={[["Pay per worker", formatINR(Math.floor(budget / workers))], ["Total budget", formatINR(budget)]]} />
            <Button type="submit" className="mt-5 w-full" disabled={create.isPending}>Publish {kind.toLowerCase()}</Button>
            {env.useMocks && <p className="mt-2 text-xs text-muted-foreground">In this preview the task is added to your list only; no budget is charged.</p>}
          </Panel>
        </div>
      </form>
    </div>
  );
}

export function PublisherTasksPage() {
  const tasks = useQuery(q.publisherTasks());
  return (
    <div className="space-y-5">
      <PageHeader title="My Tasks" description="Manage assignments and track progress for everything you've published." actions={<Button asChild><Link to="/publisher/create">Create</Link></Button>} />
      <Async query={tasks} loading={<LoadingRows />}>
        {(all) => (
          <DataTable rows={all} searchPlaceholder="Search tasks" columns={[
            { key: "title", label: "Task", value: (t) => t.title },
            { key: "category", label: "Category", value: (t) => t.category, hideOnMobile: true },
            { key: "assign", label: "Assignments", value: (t) => t.workersAssigned, render: (t) => <span className="block w-28"><span className="mb-1 block text-xs text-muted-foreground">{t.workersAssigned} of {t.workersNeeded} workers</span><MeterBar value={(t.workersAssigned / t.workersNeeded) * 100} tone="teal" /></span>, hideOnMobile: true },
            { key: "budget", label: "Budget", value: (t) => t.budget, render: (t) => formatINR(t.budget), hideOnMobile: true },
            { key: "deadline", label: "Deadline", value: (t) => t.deadline, render: (t) => formatDate(t.deadline), hideOnMobile: true },
            { key: "status", label: "Status", value: (t) => t.status, render: (t) => <StatusBadge status={t.status} />, filterable: true },
          ]} />
        )}
      </Async>
    </div>
  );
}

function ReviewDialog({ submission, onClose }: { submission: Submission | null; onClose: () => void }) {
  const [feedback, setFeedback] = useState("");
  const review = useAction(services.publisher.reviewSubmission, { invalidate: ["publisher"], success: (s) => `Submission ${s.status.toLowerCase()}`, onDone: () => { onClose(); setFeedback(""); } });
  const needsReason = feedback.trim().length < 10;
  return (
    <Dialog open={submission !== null} onOpenChange={(open) => { if (!open) { onClose(); setFeedback(""); } }}>
      {submission && (
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader><DialogTitle>Review submission</DialogTitle><DialogDescription>{submission.taskTitle}</DialogDescription></DialogHeader>
          <div className="space-y-4 text-sm">
            <section><h3 className="mb-2 font-semibold text-foreground">Worker details</h3><DetailList items={[["Worker", submission.worker], ["City", submission.workerCity], ["Tasks completed before", submission.completedTasks], ["Payment on approval", formatINR(submission.pay)], ["Submitted", formatDate(submission.submittedOn)], ["Status", <StatusBadge key="s" status={submission.status} />]]} /></section>
            <section><h3 className="mb-2 font-semibold text-foreground">Submitted files</h3><ul className="space-y-1.5">{submission.files.map((f) => <li key={f} className="flex items-center gap-2 rounded-lg bg-muted px-3 py-2 text-foreground"><FileText className="size-4 text-muted-foreground" />{f}{env.useMocks && <span className="ml-auto text-xs text-muted-foreground">sample file name</span>}</li>)}</ul><p className="mt-2 text-muted-foreground">“{submission.note}”</p></section>
            <div className="space-y-1.5"><Label htmlFor="review-feedback">Feedback for the worker</Label><Textarea id="review-feedback" rows={3} placeholder="Required when rejecting or raising a dispute (at least 10 characters)" value={feedback} onChange={(e) => setFeedback(e.target.value)} /></div>
            {submission.feedback && <p className="rounded-lg bg-muted px-3 py-2 text-muted-foreground">Previous feedback: {submission.feedback}</p>}
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" disabled={needsReason || review.isPending} onClick={() => review.mutate({ id: submission.id, decision: "Disputed", feedback: feedback.trim() })}><Flag />Raise dispute</Button>
            <Button variant="destructive" disabled={needsReason || review.isPending} onClick={() => review.mutate({ id: submission.id, decision: "Rejected", feedback: feedback.trim() })}>Reject</Button>
            <Button disabled={review.isPending} onClick={() => review.mutate({ id: submission.id, decision: "Approved", feedback: feedback.trim() })}>Approve</Button>
          </DialogFooter>
        </DialogContent>
      )}
    </Dialog>
  );
}

/** Review queue. `disputesOnly` reuses it for the Disputes screen. */
export function SubmissionsPage({ disputesOnly = false }: { disputesOnly?: boolean }) {
  const submissions = useQuery(q.submissions());
  const [openId, setOpenId] = useState<string | null>(null);
  return (
    <div className="space-y-5">
      <PageHeader title={disputesOnly ? "Disputes" : "Review Submissions"} description={disputesOnly ? "Submissions where you and the worker disagree. The platform team mediates open disputes." : "Check submitted work, then approve, reject or raise a dispute."} />
      <Async query={submissions} loading={<LoadingRows />}>
        {(all) => {
          const rows = disputesOnly ? all.filter((s) => s.status === "Disputed") : all;
          return rows.length === 0 ? <EmptyState icon={Flag} title={disputesOnly ? "No open disputes" : "No submissions yet"} /> : (
            <>
              <DataTable rows={rows} searchPlaceholder="Search by worker or task" onRowClick={(s) => setOpenId(s.id)} columns={[
                { key: "worker", label: "Worker", value: (s) => s.worker },
                { key: "task", label: "Task", value: (s) => s.taskTitle, hideOnMobile: true },
                { key: "date", label: "Submitted", value: (s) => s.submittedOn, render: (s) => formatDate(s.submittedOn), hideOnMobile: true },
                { key: "pay", label: "Pay", value: (s) => s.pay, render: (s) => formatINR(s.pay), hideOnMobile: true },
                { key: "status", label: "Status", value: (s) => s.status, render: (s) => <StatusBadge status={s.status} />, filterable: !disputesOnly },
                { key: "action", label: "Action", value: () => "", render: (s) => <Button size="sm" variant="secondary" onClick={(e) => { e.stopPropagation(); setOpenId(s.id); }}>{s.status === "Pending" ? "Review" : "Open"}</Button> },
              ]} />
              <ReviewDialog submission={all.find((s) => s.id === openId) ?? null} onClose={() => setOpenId(null)} />
            </>
          );
        }}
      </Async>
    </div>
  );
}

export function ExpensesPage() {
  const tasks = useQuery(q.publisherTasks());
  return (
    <div className="space-y-6">
      <PageHeader title="Expenses" description="What you've spent on tasks and how much budget is left." />
      {env.useMocks && <IllustrativeNote />}
      <Async query={tasks} loading={<LoadingRows />}>
        {(all) => {
          const budget = all.reduce((s, t) => s + t.budget, 0);
          const spent = all.reduce((s, t) => s + t.spent, 0);
          return (
            <>
              <StatGrid className="lg:grid-cols-3"><StatCard label="Total budget" value={formatINR(budget)} /><StatCard label="Spent" value={formatINR(spent)} tone="warning" /><StatCard label="Remaining" value={formatINR(budget - spent)} tone="success" /></StatGrid>
              <Panel title="Budget utilization" description={`${utilisation(all)}% of total budget used`}><MeterBar value={utilisation(all)} tone="teal" /></Panel>
              <DataTable rows={all} searchPlaceholder="Search expenses" columns={[
                { key: "title", label: "Task", value: (t) => t.title },
                { key: "budget", label: "Budget", value: (t) => t.budget, render: (t) => formatINR(t.budget), hideOnMobile: true },
                { key: "spent", label: "Spent", value: (t) => t.spent, render: (t) => formatINR(t.spent) },
                { key: "left", label: "Remaining", value: (t) => t.budget - t.spent, render: (t) => formatINR(t.budget - t.spent), hideOnMobile: true },
                { key: "status", label: "Status", value: (t) => t.status, render: (t) => <StatusBadge status={t.status} />, filterable: true },
              ]} />
            </>
          );
        }}
      </Async>
    </div>
  );
}
