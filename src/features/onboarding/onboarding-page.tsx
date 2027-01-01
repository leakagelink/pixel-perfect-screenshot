import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { FilterSelect } from "@/components/common/filter-select";
import { DetailList } from "@/components/common/page";
import { MeterBar, ProgressRing } from "@/components/common/progress-ring";
import { AuthLayout } from "@/components/layout/auth-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { CITIES, EDUCATION_LEVELS } from "@/constants/catalog";
import { formatLPA } from "@/utils/format";
import { Textarea } from "@/components/ui/textarea";
import { useAction } from "@/hooks/use-action";
import { useSession } from "@/hooks/use-session";
import { services } from "@/services";
import {
  emptyOnboarding,
  ONBOARDING_STEPS,
  profileCompletion,
  validateOnboardingStep,
  type OnboardingData,
} from "./onboarding-rules";

const JOB_TYPES = [
  "Full-Time",
  "Part-Time",
  "Internship",
  "Apprenticeship",
  "Temporary",
  "Contract",
];

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block space-y-1.5 text-sm font-medium text-foreground">
      <span>{label}</span>
      {children}
    </label>
  );
}

function ChipToggle({
  options,
  selected,
  onToggle,
  label,
}: {
  options: readonly string[];
  selected: string[];
  onToggle: (value: string) => void;
  label: string;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((option) => {
        const active = selected.includes(option);
        return (
          <Button
            key={option}
            type="button"
            size="sm"
            variant={active ? "default" : "outline"}
            aria-pressed={active}
            className="rounded-full"
            onClick={() => onToggle(option)}
          >
            {option}
          </Button>
        );
      })}
    </div>
  );
}

const toggle = (list: string[], value: string): string[] =>
  list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

export function OnboardingPage() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState<OnboardingData>(emptyOnboarding);
  const [error, setError] = useState<string | null>(null);
  const [skillDraft, setSkillDraft] = useState("");
  const set = <K extends keyof OnboardingData>(key: K, value: OnboardingData[K]) => {
    setData((d) => ({ ...d, [key]: value }));
    setError(null);
  };
  const last = ONBOARDING_STEPS.length - 1;

  const navigate = useNavigate();
  const { ready, user } = useSession();
  useEffect(() => {
    if (!ready) return;
    if (!user) {
      void navigate({ to: "/auth/login", search: { redirect: "/onboarding" } });
      return;
    }
    setData((d) => ({ ...d, fullName: d.fullName || user.name, phone: user.phone ?? d.phone }));
  }, [ready, user, navigate]);
  const save = useAction(services.account.completeOnboarding, {
    invalidate: ["account", "career", "jobs"],
    onDone: () => setStep(last),
  });

  const withDraft = () =>
    Array.from(
      new Set([...data.skills, ...skillDraft.split(",").map((s) => s.trim().slice(0, 60)).filter(Boolean)]),
    ).slice(0, 30);

  const next = () => {
    const current = skillDraft.trim() ? { ...data, skills: withDraft() } : data;
    if (current !== data) {
      setData(current);
      setSkillDraft("");
    }
    const problem = validateOnboardingStep(step, current);
    if (problem) return setError(problem);
    setError(null);
    if (step === last - 1) {
      save.mutate(current);
      return;
    }
    if (step === 0 && current.locations.length === 0) set("locations", [current.city]);
    setStep((s) => Math.min(last, s + 1));
  };
  const addSkill = () => {
    set("skills", withDraft());
    setSkillDraft("");
  };

  const body: ReactNode[] = [
    <>
      <Field label="Full name">
        <Input
          className="bg-card"
          autoComplete="name"
          value={data.fullName}
          onChange={(e) => set("fullName", e.target.value)}
        />
      </Field>
      <Field label="Mobile number">
        <Input
          className="bg-card"
          inputMode="numeric"
          autoComplete="tel-national"
          placeholder="10 digits"
          readOnly={Boolean(user?.phone)}
          value={data.phone}
          onChange={(e) => set("phone", e.target.value)}
        />
      </Field>
      <FilterSelect
        label="Current city"
        includeAll={false}
        value={data.city}
        options={CITIES}
        onChange={(v) => set("city", v)}
      />
    </>,
    <>
      <FilterSelect
        label="Highest qualification"
        includeAll={false}
        value={data.qualification}
        options={EDUCATION_LEVELS}
        onChange={(v) => set("qualification", v)}
      />
      <Field label="School, college or institute">
        <Input
          className="bg-card"
          value={data.institute}
          onChange={(e) => set("institute", e.target.value)}
        />
      </Field>
      <Field label="Year of passing">
        <Input
          className="bg-card"
          inputMode="numeric"
          placeholder="e.g. 2025"
          value={data.passingYear}
          onChange={(e) => set("passingYear", e.target.value)}
        />
      </Field>
    </>,
    <>
      <div className="flex items-center justify-between rounded-xl border border-border p-4">
        <Label htmlFor="fresher">I'm a fresher (no work experience yet)</Label>
        <Switch id="fresher" checked={data.fresher} onCheckedChange={(v) => set("fresher", v)} />
      </div>
      {!data.fresher && (
        <>
          <Field label="Most recent role">
            <Input
              className="bg-card"
              value={data.lastRole}
              onChange={(e) => set("lastRole", e.target.value)}
            />
          </Field>
          <Field label="Company">
            <Input
              className="bg-card"
              value={data.lastCompany}
              onChange={(e) => set("lastCompany", e.target.value)}
            />
          </Field>
          <div>
            <Label className="mb-2 flex justify-between">
              <span>Total experience</span>
              <span className="text-muted-foreground">{data.experienceYears} yrs</span>
            </Label>
            <Slider
              aria-label="Total experience in years"
              min={1}
              max={20}
              step={1}
              value={[data.experienceYears]}
              onValueChange={([v]) => set("experienceYears", v ?? 1)}
            />
          </div>
        </>
      )}
    </>,
    <>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          addSkill();
        }}
      >
        <Input
          aria-label="Add a skill"
          className="bg-card"
          placeholder="e.g. Tally, MS Excel, Communication"
          value={skillDraft}
          onChange={(e) => setSkillDraft(e.target.value)}
        />
        <Button type="submit" variant="secondary">
          Add
        </Button>
      </form>
      <ul className="flex flex-wrap gap-2" aria-label="Your skills">
        {data.skills.map((skill) => (
          <li
            key={skill}
            className="inline-flex items-center gap-1 rounded-full bg-accent py-1 pl-3 pr-1 text-sm text-accent-foreground"
          >
            {skill}
            <button
              type="button"
              aria-label={`Remove ${skill}`}
              className="grid size-6 place-items-center rounded-full hover:bg-background/60"
              onClick={() =>
                set(
                  "skills",
                  data.skills.filter((s) => s !== skill),
                )
              }
            >
              <X className="size-3.5" />
            </button>
          </li>
        ))}
        {data.skills.length === 0 && (
          <li className="text-sm text-muted-foreground">No skills added yet.</li>
        )}
      </ul>
    </>,
    <ChipToggle
      label="Preferred job locations"
      options={CITIES}
      selected={data.locations}
      onToggle={(v) => set("locations", toggle(data.locations, v))}
    />,
    <div>
      <Label className="mb-3 flex justify-between">
        <span>Expected annual salary</span>
        <span className="font-display text-lg font-bold text-foreground">
          {formatLPA(data.expectedSalary)}
        </span>
      </Label>
      <Slider
        aria-label="Expected annual salary"
        min={100000}
        max={3000000}
        step={50000}
        value={[data.expectedSalary]}
        onValueChange={([v]) => set("expectedSalary", v ?? 100000)}
      />
      <p className="mt-3 text-sm text-muted-foreground">
        About ₹{Math.round(data.expectedSalary / 12).toLocaleString("en-IN")} per month before
        deductions.
      </p>
    </div>,
    <div className="space-y-2">
      <Label htmlFor="about">Short summary (optional)</Label>
      <Textarea
        id="about"
        rows={5}
        maxLength={1500}
        placeholder="Write two or three lines about your skills and the work you want."
        value={data.about ?? ""}
        onChange={(e) => set("about", e.target.value)}
      />
      <p className="text-xs text-muted-foreground">
        NearKaam builds your resume from these answers. You can add more later on the Resume page.
      </p>
    </div>,
    <>
      <div>
        <Label className="mb-2 block">Job types you're open to</Label>
        <ChipToggle
          label="Job types"
          options={JOB_TYPES}
          selected={data.jobTypes}
          onToggle={(v) => set("jobTypes", toggle(data.jobTypes, v))}
        />
      </div>
      <FilterSelect
        label="Preferred work mode"
        includeAll={false}
        value={data.workMode}
        options={["Any", "On-site", "Hybrid", "Remote", "Work From Home"]}
        onChange={(v) => set("workMode", v)}
      />
      <div className="flex items-center justify-between rounded-xl border border-border p-4">
        <Label htmlFor="gigs">Show me gigs and microtasks too</Label>
        <Switch id="gigs" checked={data.openToGigs} onCheckedChange={(v) => set("openToGigs", v)} />
      </div>
    </>,
    <div className="space-y-6">
      <div className="flex items-center gap-5">
        <ProgressRing value={profileCompletion(data)} label="Profile completion" />
        <div>
          <p className="text-lg font-semibold text-foreground">Your profile is ready</p>
          <p className="text-sm text-muted-foreground">
            You can edit any of this later from Resume and Settings.
          </p>
        </div>
      </div>
      <DetailList
        items={[
          ["Name", data.fullName],
          ["City", data.city],
          ["Qualification", data.qualification],
          [
            "Experience",
            data.fresher ? "Fresher" : `${data.experienceYears} yrs · ${data.lastRole}`,
          ],
          ["Skills", data.skills.join(", ")],
          ["Preferred locations", data.locations.join(", ")],
          ["Expected salary", formatLPA(data.expectedSalary)],
          ["Summary", data.about?.trim() || "Not added"],
        ]}
      />
      <Button asChild size="lg" className="w-full">
        <Link to="/candidate">Go to my dashboard</Link>
      </Button>
    </div>,
  ];

  return (
    <AuthLayout
      wide
      title={ONBOARDING_STEPS[step] ?? ""}
      subtitle={`Step ${step + 1} of ${ONBOARDING_STEPS.length}`}
    >
      <div className="-mt-4 mb-6">
        <MeterBar value={((step + 1) / ONBOARDING_STEPS.length) * 100} />
      </div>
      <div className="surface space-y-4 p-5 sm:p-6">{body[step]}</div>
      {error && (
        <p role="alert" className="mt-3 text-sm text-destructive">
          {error}
        </p>
      )}
      {step < last && (
        <div className="mt-6 flex items-center justify-between gap-3">
          <Button
            variant="outline"
            disabled={step === 0}
            onClick={() => {
              setError(null);
              setStep((s) => s - 1);
            }}
          >
            <ArrowLeft />
            Back
          </Button>
          <Button onClick={next} disabled={save.isPending}>
            {step === last - 1 ? (save.isPending ? "Saving…" : "Finish") : "Continue"}
            <ArrowRight />
          </Button>
        </div>
      )}
      {step === 0 && (
        <Button asChild variant="ghost" className="mt-3 w-full">
          <Link to="/candidate">Skip for now</Link>
        </Button>
      )}
      {step === last && (
        <Button variant="ghost" className="mt-4" onClick={() => setStep(0)}>
          <ArrowLeft />
          Edit my answers
        </Button>
      )}
    </AuthLayout>
  );
}
