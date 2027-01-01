import { useQuery } from "@tanstack/react-query";
import { Keyboard, Lightbulb, Mic, Square, Timer } from "lucide-react";
import { useEffect, useState } from "react";
import { IllustrativeNote } from "@/components/common/badges";
import { PageHeader, Panel } from "@/components/common/page";
import { MeterBar, ProgressRing } from "@/components/common/progress-ring";
import { Async, LoadingRows } from "@/components/common/states";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { env } from "@/config/env";
import { q } from "@/hooks/queries";
import { useAction } from "@/hooks/use-action";
import { services } from "@/services";
import { cn } from "@/lib/utils";
import type { InterviewQuestion } from "@/types";
import { isAndroidApp } from "@/utils/device";

type Track = InterviewQuestion["track"];
const TRACKS: Track[] = ["HR", "Technical", "Role-specific"];
const SECONDS_PER_QUESTION = 120;
const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

export function InterviewSimulatorPage() {
  const questions = useQuery(q.interviewQuestions());
  const savePractice = useAction(services.career.saveInterviewPractice, { invalidate: ["career"], success: "Practice saved" });
  const [track, setTrack] = useState<Track>("HR");
  const [mode, setMode] = useState<"text" | "voice">("text");
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [recording, setRecording] = useState(false);
  const [recorded, setRecorded] = useState<string[]>([]);
  const [secondsLeft, setSecondsLeft] = useState(SECONDS_PER_QUESTION);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (!running || secondsLeft <= 0) return;
    const timer = window.setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [running, secondsLeft]);

  const restart = (nextTrack: Track = track) => { setTrack(nextTrack); setIndex(0); setAnswers({}); setRecorded([]); setRecording(false); setSecondsLeft(SECONDS_PER_QUESTION); setRunning(false); setFinished(false); };

  return (
    <div className="space-y-6">
      <PageHeader title="Interview Practice" description="Practise with a timer, type your answers, and see where to improve." />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs className="min-w-0" value={track} onValueChange={(v) => restart(v as Track)}><TabsList className="no-scrollbar h-auto max-w-full justify-start overflow-x-auto">{TRACKS.map((t) => <TabsTrigger key={t} value={t}>{t} interview</TabsTrigger>)}</TabsList></Tabs>
        {!isAndroidApp() && (
          <div className="flex gap-2" role="group" aria-label="Answer mode">
            <Button size="sm" variant={mode === "text" ? "default" : "outline"} aria-pressed={mode === "text"} onClick={() => setMode("text")}><Keyboard />Text</Button>
            <Button size="sm" variant={mode === "voice" ? "default" : "outline"} aria-pressed={mode === "voice"} onClick={() => setMode("voice")}><Mic />Voice</Button>
          </div>
        )}
      </div>
      <Async query={questions} loading={<LoadingRows />}>
        {(all) => {
          const set = all.filter((item) => item.track === track);
          const current = set[index];
          const answered = set.filter((item) => (answers[item.id] ?? "").trim().length >= 20 || recorded.includes(item.id));
          const readiness = set.length ? Math.round((answered.length / set.length) * 100) : 0;
          if (!current) return null;

          if (finished) {
            return (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
                <Panel title="Interview readiness score">
                  <div className="flex items-center gap-5"><ProgressRing value={readiness} size={112} label="Interview readiness" /><p className="text-sm text-muted-foreground">{answered.length} of {set.length} questions answered in enough detail.</p></div>
                  <Button className="mt-5 w-full" onClick={() => restart()}>Practise again</Button>
                </Panel>
                <Panel title="Feedback dashboard">
                  <ul className="space-y-4">
                    {set.map((item) => {
                      const words = (answers[item.id] ?? "").trim().split(/\s+/).filter(Boolean).length;
                      const spoken = recorded.includes(item.id);
                      const coverage = spoken ? 60 : Math.min(100, Math.round((words / 60) * 100));
                      return (
                        <li key={item.id}>
                          <p className="text-sm font-medium text-foreground">{item.question}</p>
                          <div className="my-1.5"><MeterBar value={coverage} tone={coverage >= 60 ? "success" : "warning"} /></div>
                          <p className="text-xs text-muted-foreground">{spoken ? "Voice practice was marked complete. Audio is not stored or scored." : words === 0 ? "Not answered." : `${words} words. ${words < 40 ? "Add a specific example to strengthen it." : "Good length — check that it ends with a result."}`} Tip: {item.tip}</p>
                        </li>
                      );
                    })}
                  </ul>
                  <div className="mt-4"><IllustrativeNote>Feedback here is based only on answer length. It is practice guidance, not an employer score.</IllustrativeNote></div>
                </Panel>
              </div>
            );
          }

          return (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
              <section className="surface min-w-0 p-6">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm text-muted-foreground">Question {index + 1} of {set.length}</p>
                  <p className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-display text-sm font-bold", secondsLeft <= 20 ? "bg-destructive/10 text-destructive" : "bg-accent text-accent-foreground")} aria-label={`Time left ${clock(secondsLeft)}`}><Timer className="size-4" />{clock(secondsLeft)}</p>
                </div>
                <h2 className="mt-4 text-xl font-bold text-foreground sm:text-2xl">{current.question}</h2>
                <div className="mt-5">
                  {mode === "text" ? (
                    <Textarea aria-label="Your answer" rows={7} placeholder="Type your answer here" value={answers[current.id] ?? ""} onFocus={() => setRunning(true)} onChange={(e) => setAnswers((a) => ({ ...a, [current.id]: e.target.value }))} />
                  ) : (
                    <div className="flex flex-col items-center rounded-2xl border border-dashed border-border p-8 text-center">
                      <div className="flex h-10 items-end gap-1" aria-hidden="true">{Array.from({ length: 18 }, (_, i) => <span key={i} className={cn("w-1.5 rounded-full bg-primary/60", recording && "animate-pulse")} style={{ height: `${recording ? 30 + ((i * 37) % 70) : 15}%`, animationDelay: `${i * 60}ms` }} />)}</div>
                      <Button className="mt-5" variant={recording ? "destructive" : "default"} onClick={() => { setRunning(true); if (recording) setRecorded((r) => (r.includes(current.id) ? r : [...r, current.id])); setRecording((v) => !v); }}>
                        {recording ? <><Square />Stop recording</> : <><Mic />{recorded.includes(current.id) ? "Record again" : "Start recording"}</>}
                      </Button>
                      <p className="mt-3 text-xs text-muted-foreground">{recorded.includes(current.id) ? "Answer marked as practised." : "This is a practice timer. No audio is captured or stored."}</p>
                    </div>
                  )}
                </div>
                <div className="mt-6 flex flex-wrap justify-between gap-3">
                  <Button variant="outline" disabled={index === 0} onClick={() => { setIndex(index - 1); setSecondsLeft(SECONDS_PER_QUESTION); setRecording(false); }}>Previous</Button>
                  {index < set.length - 1
                    ? <Button onClick={() => { setIndex(index + 1); setSecondsLeft(SECONDS_PER_QUESTION); setRecording(false); }}>Next question</Button>
                    : <Button onClick={() => { setFinished(true); setRunning(false); savePractice.mutate({ track, answers: set.map((item) => ({ question: item.question, answer: answers[item.id] ?? "" })) }); }}>Finish and see feedback</Button>}
                </div>
              </section>
              <div className="space-y-6">
                <Panel title="Tip for this question"><p className="flex gap-2 text-sm text-muted-foreground"><Lightbulb className="mt-0.5 size-4 shrink-0 text-warning" />{current.tip}</p></Panel>
                <Panel title="Question cards">
                  <ol className="space-y-2">
                    {set.map((item, i) => (
                      <li key={item.id}><button type="button" onClick={() => { setIndex(i); setSecondsLeft(SECONDS_PER_QUESTION); }} className={cn("w-full rounded-xl border p-3 text-left text-sm", i === index ? "border-primary bg-accent text-accent-foreground" : "border-border text-muted-foreground hover:border-primary")}>{i + 1}. {item.question}</button></li>
                    ))}
                  </ol>
                </Panel>
              </div>
            </div>
          );
        }}
      </Async>
    </div>
  );
}
