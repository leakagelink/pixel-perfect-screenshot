import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { BadgeIndianRupee, CircleCheck, ClipboardList, Clock, Hourglass, Wallet, X } from "lucide-react";
import { useState } from "react";
import { GigCard } from "@/components/cards/gig-card";
import { IllustrativeNote, StatusBadge } from "@/components/common/badges";
import { FilterSelect } from "@/components/common/filter-select";
import { DetailList, PageHeader, Panel, StatCard, StatGrid } from "@/components/common/page";
import { Async, EmptyState, LoadingRows } from "@/components/common/states";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { env } from "@/config/env";
import { q } from "@/hooks/queries";
import { useAction } from "@/hooks/use-action";
import { services } from "@/services";
import type { EarnKind, WorkerTask } from "@/types";
import { ALL } from "@/utils/filters";
import { formatDate, formatINR } from "@/utils/format";

function DisputeBox({ taskId }: { taskId: string }) {
  const [reason, setReason] = useState("");
  const dispute = useAction(services.gigs.disputeTask, { invalidate: ["tasks"], success: "Dispute opened" });
  return (
    <div className="space-y-2">
      <Label htmlFor="dispute-reason">Dispute this task</Label>
      <Textarea id="dispute-reason" rows={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Explain the problem in at least 10 characters" />
      <Button variant="outline" disabled={reason.trim().length < 10 || dispute.isPending} onClick={() => dispute.mutate({ taskId, reason: reason.trim() })}>Open dispute</Button>
    </div>
  );
}

function TaskList({ tasks, empty }: { tasks: WorkerTask[]; empty: string }) {
  if (tasks.length === 0) return <EmptyState icon={ClipboardList} title={empty} />;
  return (
    <ul className="space-y-3">
      {tasks.map((task) => (
        <li key={task.id} className="surface grid gap-3 p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
          <div className="min-w-0">
            <p className="truncate font-medium text-foreground">{task.title}</p>
            <p className="truncate text-sm text-muted-foreground">{task.publisher} · {formatINR(task.pay)} · Due {formatDate(task.deadline)}</p>
            {task.feedback && <p className="mt-1 text-sm text-destructive">Feedback: {task.feedback}</p>}
          </div>
          <div className="flex items-center gap-2"><StatusBadge status={task.status} /><Button asChild size="sm" variant="secondary"><Link to="/candidate/tasks/$taskId" params={{ taskId: task.id }}>{task.status === "Active" ? "Submit work" : "View"}</Link></Button></div>
        </li>
      ))}
    </ul>
  );
}

export function GigWorkerPage() {
  const tasks = useQuery(q.myTasks());
  const gigs = useQuery(q.gigs());
  const wallet = useQuery(q.wallet());
  const payouts = useQuery(q.payouts());
  const all = tasks.data ?? [];
  const by = (...statuses: WorkerTask["status"][]) => all.filter((t) => statuses.includes(t.status));
  return (
    <div className="space-y-6">
      <PageHeader title="Gigs & Tasks" description="Your tasks, approvals and earnings from the gig marketplace." actions={<><Button asChild variant="outline"><Link to="/candidate/earn">Earn While Searching</Link></Button><Button asChild><Link to="/gigs">Browse marketplace</Link></Button></>} />
      {env.useMocks && <IllustrativeNote>Balances and earnings below are illustrative mock figures, not real money.</IllustrativeNote>}
      <StatGrid>
        <StatCard label="Available tasks" value={gigs.data?.length ?? "–"} icon={ClipboardList} />
        <StatCard label="Active tasks" value={by("Active").length} icon={Clock} tone="warning" />
        <StatCard label="Completed tasks" value={by("Approved").length} icon={CircleCheck} tone="success" />
        <StatCard label="Pending approvals" value={by("Submitted").length} icon={Hourglass} tone="teal" />
        <StatCard label="Total earnings" value={wallet.data ? formatINR(wallet.data.totalEarned) : "–"} icon={BadgeIndianRupee} tone="success" />
        <StatCard label="Pending earnings" value={wallet.data ? formatINR(wallet.data.pending) : "–"} icon={Hourglass} tone="warning" />
        <StatCard label="Available balance" value={wallet.data ? formatINR(wallet.data.available) : "–"} icon={Wallet} />
        <StatCard label="Withdrawal requests" value={payouts.data?.filter((p) => p.status !== "Paid").length ?? "–"} icon={BadgeIndianRupee} tone="teal" />
      </StatGrid>
      <Async query={tasks} loading={<LoadingRows />}>
        {() => (
          <Tabs defaultValue="active">
            <TabsList className="no-scrollbar h-auto max-w-full justify-start overflow-x-auto">
              <TabsTrigger value="active">Active ({by("Active").length})</TabsTrigger>
              <TabsTrigger value="pending">Pending approval ({by("Submitted").length})</TabsTrigger>
              <TabsTrigger value="done">Completed ({by("Approved").length})</TabsTrigger>
              <TabsTrigger value="rejected">Rejected ({by("Rejected", "Disputed").length})</TabsTrigger>
            </TabsList>
            <TabsContent value="active"><TaskList tasks={by("Active")} empty="No active tasks" /></TabsContent>
            <TabsContent value="pending"><TaskList tasks={by("Submitted")} empty="Nothing waiting for approval" /></TabsContent>
            <TabsContent value="done"><TaskList tasks={by("Approved")} empty="No completed tasks yet" /></TabsContent>
            <TabsContent value="rejected"><TaskList tasks={by("Rejected", "Disputed")} empty="No rejected tasks" /></TabsContent>
          </Tabs>
        )}
      </Async>
      <Panel title="Recommended for you" action={<Button asChild variant="ghost" size="sm"><Link to="/gigs">See all</Link></Button>}>
        <Async query={gigs}>{(list) => <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{list.filter((g) => g.popular).slice(0, 3).map((g) => <GigCard key={g.id} gig={g} />)}</div>}</Async>
      </Panel>
    </div>
  );
}

export function TaskSubmissionPage({ taskId }: { taskId: string }) {
  const task = useQuery(q.myTask(taskId));
  const gigs = useQuery(q.gigs());
  const [note, setNote] = useState("");
  const [files, setFiles] = useState<string[]>([]);
  const submit = useAction(services.gigs.submitTask, { invalidate: ["tasks"], success: "Work submitted for review" });
  const tooShort = note.trim().length < 10;
  return (
    <div className="space-y-5">
      <Link to="/candidate/gigs" className="text-sm text-muted-foreground hover:text-foreground">← Back to Gigs & Tasks</Link>
      <Async query={task} isEmpty={(t) => t === null} empty={<EmptyState title="Task not found" />}>
        {(t) => {
          if (!t) return null;
          const gig = gigs.data?.find((g) => g.id === t.gigId);
          return (
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
              <div className="space-y-5">
                <section className="surface p-6">
                  <div className="flex flex-wrap items-center gap-2"><h1 className="text-xl font-bold text-foreground">{t.title}</h1><StatusBadge status={t.status} /></div>
                  <div className="mt-4"><DetailList items={[["Publisher", t.publisher], ["Payment", formatINR(t.pay)], ["Deadline", formatDate(t.deadline)], ["Submission status", t.status]]} /></div>
                </section>
                <Panel title="Instructions"><ol className="list-decimal space-y-2 pl-5 text-sm text-muted-foreground">{(gig?.instructions ?? ["Follow the brief shared by the publisher."]).map((i) => <li key={i}>{i}</li>)}</ol></Panel>
              </div>
              <Panel title="Submit your work">
                {t.status === "Active" ? (
                  <div className="space-y-4">
                    <div className="space-y-1.5"><Label htmlFor="sub-note">Text submission</Label><Textarea id="sub-note" rows={5} placeholder="Describe what you completed (at least 10 characters)" value={note} onChange={(e) => setNote(e.target.value)} /></div>
                    <div>
                      <Label htmlFor="sub-link">Proof link (optional)</Label>
                      <Input id="sub-link" placeholder="https://..." onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); const value = e.currentTarget.value.trim(); if (value) { setFiles((f) => [...f, value]); e.currentTarget.value = ""; } } }} />
                      <p className="text-xs text-muted-foreground">The Android app cannot open a file picker. Paste a web link to your work, then press Enter.</p>
                      {files.length > 0 && <ul className="mt-3 space-y-1.5">{files.map((name, i) => <li key={`${name}-${i}`} className="flex items-center justify-between rounded-lg bg-muted px-3 py-1.5 text-sm text-foreground"><span className="truncate">{name}</span><button type="button" aria-label={`Remove ${name}`} onClick={() => setFiles((f) => f.filter((_, index) => index !== i))}><X className="size-4" /></button></li>)}</ul>}
                    </div>
                    <Button className="w-full" disabled={tooShort || submit.isPending} onClick={() => submit.mutate({ taskId: t.id, note: note.trim(), files })}>Submit task</Button>
                  </div>
                ) : (
                  <div className="space-y-3 text-sm text-muted-foreground">
                    <p>{t.status === "Submitted" ? "Your work is with the publisher. Earnings move to your available balance once it is approved." : t.status === "Approved" ? "Approved. The payment was added to your wallet." : t.status === "Disputed" ? "This task is under dispute." : "This submission was not accepted."}</p>
                    {t.feedback && <p className="rounded-lg bg-destructive/10 px-3 py-2 text-destructive">Publisher feedback: {t.feedback}</p>}
                    {(t.status === "Submitted" || t.status === "Rejected") && <DisputeBox taskId={t.id} />}
                    <Button asChild variant="outline"><Link to="/candidate/wallet">Open wallet</Link></Button>
                  </div>
                )}
              </Panel>
            </div>
          );
        }}
      </Async>
    </div>
  );
}

const EARN_KINDS: EarnKind[] = ["Microtask", "Part-time job", "Freelance project", "Temporary work", "Paid internship", "Local gig", "Weekend job"];

export function EarnPage() {
  const gigs = useQuery(q.gigs());
  const [kind, setKind] = useState(ALL);
  const [difficulty, setDifficulty] = useState(ALL);
  return (
    <div className="space-y-5">
      <PageHeader title="Earn While Searching" description="Ways to earn while you look for the right job — from five-minute microtasks to weekend work." />
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label="Type of work">
        {[ALL, ...EARN_KINDS].map((k) => <Button key={k} size="sm" className="shrink-0 rounded-full" variant={kind === k ? "default" : "outline"} aria-pressed={kind === k} onClick={() => setKind(k)}>{k === ALL ? "Everything" : `${k}s`}</Button>)}
      </div>
      <FilterSelect label="Difficulty" className="max-w-56" value={difficulty} options={["Easy", "Medium", "Advanced"]} onChange={setDifficulty} />
      <Async query={gigs}>
        {(all) => {
          const visible = all.filter((g) => (kind === ALL || g.kind === kind) && (difficulty === ALL || g.difficulty === difficulty));
          return visible.length === 0 ? <EmptyState title="Nothing in this category right now" /> : <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{visible.map((g) => <GigCard key={g.id} gig={g} />)}</div>;
        }}
      </Async>
    </div>
  );
}
