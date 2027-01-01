import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Bot, Send, Trash2 } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { IllustrativeNote } from "@/components/common/badges";
import { PageHeader, Panel } from "@/components/common/page";
import { Async, LoadingRows } from "@/components/common/states";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { q } from "@/hooks/queries";
import { useAction } from "@/hooks/use-action";
import { cn } from "@/lib/utils";
import { env } from "@/config/env";
import { services } from "@/services";
import type { AgentMessage, Job } from "@/types";
import { formatSalaryRange } from "@/utils/format";

const PROMPTS = ["Recommend jobs for me", "Improve my resume", "Help me write a cover letter", "Prepare me for an interview", "Which applications should I send this week?"];
const DAILY_TASKS = ["Apply to two matching jobs", "Add one result with a number to your resume", "Practise one HR interview question", "Take the MS Excel assessment"];

function Bubble({ message, jobs }: { message: AgentMessage; jobs: Job[] }) {
  const mine = message.from === "user";
  const recommended = (message.jobIds ?? []).flatMap((id) => jobs.filter((j) => j.id === id));
  return (
    <div className={cn("flex", mine ? "justify-end" : "justify-start")}>
      <div className={cn("max-w-[85%] space-y-2", mine ? "items-end" : "items-start")}>
        <p className={cn("rounded-2xl px-4 py-2.5 text-sm", mine ? "rounded-br-md bg-primary text-primary-foreground" : "rounded-bl-md bg-muted text-foreground")}>{message.text}</p>
        {recommended.map((job) => (
          <Link key={job.id} to="/jobs/$jobId" params={{ jobId: job.id }} className="block rounded-xl border border-border bg-card p-3 text-sm hover:border-primary">
            <span className="font-medium text-foreground">{job.title}</span>
            <span className="block text-xs text-muted-foreground">{job.company} · {job.city} · {formatSalaryRange(job.salaryMin, job.salaryMax)} · {job.matchScore}% match{env.useMocks ? " (sample)" : ""}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function AgentPage() {
  const history = useQuery(q.agent());
  const usage = useQuery(q.agentUsage());
  const jobs = useQuery(q.jobs());
  const passport = useQuery(q.passport());
  const report = useAction(services.account.reportAgentReply, { success: "Reply reported" });
  const [draft, setDraft] = useState("");
  const [done, setDone] = useState<string[]>([]);
  const send = useAction(services.agent.send, { invalidate: ["agent", "agent-usage"] });
  const clear = useAction(() => services.agent.clear(), { invalidate: ["agent", "agent-usage"] });
  const endRef = useRef<HTMLDivElement>(null);
  const count = history.data?.length ?? 0;

  useEffect(() => { endRef.current?.scrollIntoView({ block: "nearest" }); }, [count, send.isPending]);

  const submit = (text: string) => {
    const value = text.trim();
    if (!value || send.isPending) return;
    setDraft("");
    send.mutate(value);
  };
  const onSubmit = (event: FormEvent) => { event.preventDefault(); submit(draft); };

  return (
    <>
      <PageHeader title="AI Job Agent" description="Chat about private-sector jobs, your resume, cover letters and interview preparation." actions={<Button asChild variant="outline"><Link to="/candidate/apply-for-me">Quick Apply</Link></Button>} />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <section className="surface flex h-[34rem] min-w-0 flex-col" aria-label="Career chat">
          <div className="flex items-center justify-between gap-3 border-b border-border p-4">
            <div className="flex items-center gap-3"><span className="grid size-9 place-items-center rounded-xl bg-brand text-primary-foreground"><Bot className="size-5" /></span><div><p className="text-sm font-semibold text-foreground">Career Agent</p><p className="text-xs text-muted-foreground">{usage.data ? `${usage.data.used} of ${usage.data.limit} messages today · ${usage.data.mode === "ai" ? "AI replies" : "Guided replies"}` : "Career guidance"}</p></div></div>
            <Button variant="ghost" size="sm" disabled={clear.isPending || count <= 1} onClick={() => clear.mutate(undefined)}><Trash2 />Clear conversation</Button>
          </div>
          <div className="flex-1 overflow-y-auto p-4" aria-live="polite">
            <Async query={history} loading={<LoadingRows count={3} />}>
              {(messages) => (
                <ul className="space-y-3">
                  {messages.map((m) => (
                    <li key={m.id} className="space-y-1">
                      <Bubble message={m} jobs={jobs.data ?? []} />
                      {m.from === "agent" && m.id !== "welcome" && (
                        <button type="button" className="text-xs text-muted-foreground underline-offset-2 hover:underline" onClick={() => report.mutate({ messageId: m.id, reason: "Unhelpful or unsafe reply", text: m.text })}>Report this reply</button>
                      )}
                    </li>
                  ))}
                  {send.isPending && (
                    <li className="flex justify-start" aria-label="Agent is typing">
                      <span className="flex gap-1 rounded-2xl rounded-bl-md bg-muted px-4 py-3.5">{[0, 1, 2].map((i) => <span key={i} className="size-2 animate-bounce rounded-full bg-muted-foreground" style={{ animationDelay: `${i * 120}ms` }} />)}</span>
                    </li>
                  )}
                </ul>
              )}
            </Async>
            <div ref={endRef} />
          </div>
          <div className="border-t border-border p-3">
            <div className="no-scrollbar mb-2 flex gap-2 overflow-x-auto" aria-label="Suggested prompts">
              {PROMPTS.map((prompt) => <Button key={prompt} type="button" variant="outline" size="sm" className="shrink-0 rounded-full" disabled={send.isPending} onClick={() => submit(prompt)}>{prompt}</Button>)}
            </div>
            <form onSubmit={onSubmit} className="flex gap-2">
              <Input aria-label="Message the career agent" placeholder="Ask about jobs, your resume or interviews" value={draft} onChange={(e) => setDraft(e.target.value)} />
              <Button type="submit" size="icon" aria-label="Send message" disabled={draft.trim() === "" || send.isPending}><Send /></Button>
            </form>
          </div>
        </section>

        <div className="space-y-6">
          <Panel title="What the agent knows" description="Context used for suggestions">
            <Async query={passport} loading={<LoadingRows count={2} />}>
              {(p) => <ul className="space-y-2 text-sm text-muted-foreground"><li><span className="font-medium text-foreground">{p.name}</span> · {p.city}</li><li>{p.headline}</li><li>Skills: {p.skills.join(", ")}</li></ul>}
            </Async>
          </Panel>
          {env.useMocks && (
            <Panel title="Job matching insights">
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>Strongest match: accounts and operations roles in your city.</li>
                <li>Most requested skill you're missing: GST filing.</li>
                <li>Roles asking for 2+ years lower your match score.</li>
              </ul>
              <div className="mt-3"><IllustrativeNote>Example insights, not a real assessment.</IllustrativeNote></div>
            </Panel>
          )}
          <Panel title="Daily career tasks" description={`${done.length} of ${DAILY_TASKS.length} done`}>
            <ul className="space-y-2.5">
              {DAILY_TASKS.map((task) => (
                <li key={task} className="flex items-start gap-2.5">
                  <Checkbox id={`task-${task}`} checked={done.includes(task)} onCheckedChange={() => setDone((d) => (d.includes(task) ? d.filter((t) => t !== task) : [...d, task]))} />
                  <label htmlFor={`task-${task}`} className={cn("text-sm", done.includes(task) ? "text-muted-foreground line-through" : "text-foreground")}>{task}</label>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </>
  );
}
