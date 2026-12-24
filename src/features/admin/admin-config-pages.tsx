import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { BarsChart, DonutChart, TrendChart } from "@/components/charts/charts";
import { AdFreeBadge, IllustrativeNote, StatusBadge } from "@/components/common/badges";
import { DataTable } from "@/components/common/data-table";
import { FilterSelect } from "@/components/common/filter-select";
import { PageHeader, Panel, StatCard, StatGrid } from "@/components/common/page";
import { MeterBar } from "@/components/common/progress-ring";
import { Async, LoadingRows } from "@/components/common/states";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { env } from "@/config/env";
import { PLANS } from "@/constants/plans";
import { q } from "@/hooks/queries";
import { notifyBackendNeeded, useAction } from "@/hooks/use-action";
import { services } from "@/services";
import type { Plan } from "@/types";
import { formatDate, formatINR } from "@/utils/format";

function SaveBar({ what }: { what: string }) {
  return (
    <div className="flex justify-end">
      <Button onClick={() => notifyBackendNeeded(`Saving ${what}`)}>Save changes</Button>
    </div>
  );
}

function Toggle({
  id,
  label,
  hint,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-border p-4">
      <div>
        <Label htmlFor={id}>{label}</Label>
        {hint && <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>}
      </div>
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
    </div>
  );
}

const SUBSCRIBERS: Record<string, number> = { free: 16210, plus: 1320, pro: 640, premium: 250 };

export function AdminMembershipsPage() {
  const [plans, setPlans] = useState<Plan[]>(PLANS);
  const [selectedId, setSelectedId] = useState<string>("plus");
  const selected = plans.find((p) => p.id === selectedId) ?? (plans[0] as Plan);
  const allFeatures = Array.from(new Set(PLANS.flatMap((p) => p.features)));
  const update = (patch: Partial<Plan>) =>
    setPlans((list) => list.map((p) => (p.id === selected.id ? { ...p, ...patch } : p)));
  return (
    <div className="space-y-6">
      <PageHeader
        title="Memberships"
        description="Edit plans, prices, validity and features, and see who is subscribed."
      />
      {env.useMocks && (
        <IllustrativeNote>
          Subscriber counts are samples. Edits apply to this screen only until the backend stores plan
          configuration.
        </IllustrativeNote>
      )}
      <section aria-label="Subscription overview">
        <StatGrid>
          {plans.map((p) => (
            <StatCard
              key={p.id}
              label={`${p.name} members`}
              value={(SUBSCRIBERS[p.id] ?? 0).toLocaleString("en-IN")}
              hint={p.price > 0 ? `${formatINR(p.price)} / ${p.days} days` : "Free"}
            />
          ))}
        </StatGrid>
      </section>
      <div className="grid gap-6 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <Panel title="Plans">
          <ul className="space-y-2">
            {plans.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  aria-pressed={p.id === selected.id}
                  onClick={() => setSelectedId(p.id)}
                  className={`w-full rounded-xl border p-3 text-left text-sm ${p.id === selected.id ? "border-primary bg-accent text-accent-foreground" : "border-border text-foreground hover:border-primary"}`}
                >
                  <span className="block font-medium">{p.name}</span>
                  <span className="text-xs text-muted-foreground">
                    {formatINR(p.price)}
                    {p.days > 0 ? ` · ${p.days} days` : ""}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel
          title={`Plan editor — ${selected.name}`}
          action={selected.adFree ? <AdFreeBadge /> : undefined}
        >
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="plan-name">Plan name</Label>
              <Input
                id="plan-name"
                className="bg-card"
                value={selected.name}
                onChange={(e) => update({ name: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="plan-price">Price (₹)</Label>
              <Input
                id="plan-price"
                className="bg-card"
                inputMode="numeric"
                value={selected.price}
                onChange={(e) => update({ price: Number(e.target.value.replace(/[^0-9]/g, "")) })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="plan-days">Validity (days)</Label>
              <Input
                id="plan-days"
                className="bg-card"
                inputMode="numeric"
                value={selected.days}
                onChange={(e) => update({ days: Number(e.target.value.replace(/[^0-9]/g, "")) })}
              />
            </div>
          </div>
          <div className="mt-4">
            <Toggle
              id="plan-adfree"
              label="Ad-free experience"
              hint="Members on this plan never see ad placements."
              checked={selected.adFree}
              onChange={(v) => update({ adFree: v })}
            />
          </div>
          <h3 className="mb-2 mt-5 text-sm font-semibold text-foreground">Feature configuration</h3>
          <ul className="grid gap-2 sm:grid-cols-2">
            {allFeatures.map((feature) => {
              const on = selected.features.includes(feature);
              return (
                <li key={feature} className="flex items-center gap-2.5">
                  <Checkbox
                    id={`feat-${feature}`}
                    checked={on}
                    onCheckedChange={() =>
                      update({
                        features: on
                          ? selected.features.filter((f) => f !== feature)
                          : [...selected.features, feature],
                      })
                    }
                  />
                  <label htmlFor={`feat-${feature}`} className="text-sm text-foreground">
                    {feature}
                  </label>
                </li>
              );
            })}
          </ul>
          <div className="mt-5">
            <SaveBar what="plan configuration" />
          </div>
        </Panel>
      </div>
    </div>
  );
}

export function AdminCvDistributionPage() {
  const items = useQuery(q.cvDistribution());
  const candidates = useQuery(q.candidates());
  const campaigns = [
    {
      id: "cmp-1",
      name: "Accounts freshers — Indore & Bhopal",
      candidates: 42,
      companies: 18,
      consultancies: 4,
      delivered: 86,
      responses: 9,
      status: "Active",
    },
    {
      id: "cmp-2",
      name: "Support roles — Lucknow",
      candidates: 31,
      companies: 12,
      consultancies: 3,
      delivered: 100,
      responses: 6,
      status: "Completed",
    },
    {
      id: "cmp-3",
      name: "Junior developers — Pune",
      candidates: 26,
      companies: 15,
      consultancies: 2,
      delivered: 40,
      responses: 2,
      status: "Active",
    },
    {
      id: "cmp-4",
      name: "Sales executives — Jaipur",
      candidates: 19,
      companies: 9,
      consultancies: 2,
      delivered: 0,
      responses: 0,
      status: "Draft",
    },
  ];
  return (
    <div className="space-y-6">
      <PageHeader
        title="CV Distribution"
        description="Campaigns that share paid members' CVs with target companies and consultancies."
      />
      {env.useMocks && (
        <IllustrativeNote>
          Sample campaigns only. No CV has been distributed from this preview.
        </IllustrativeNote>
      )}
      <Tabs defaultValue="campaigns">
        <TabsList className="no-scrollbar h-auto max-w-full justify-start overflow-x-auto">
          <TabsTrigger value="campaigns">Distribution campaigns</TabsTrigger>
          <TabsTrigger value="candidates">Candidate list</TabsTrigger>
          <TabsTrigger value="targets">Targets & outreach</TabsTrigger>
        </TabsList>
        <TabsContent value="campaigns">
          <DataTable
            rows={campaigns}
            searchPlaceholder="Search campaigns"
            columns={[
              { key: "name", label: "Campaign", value: (c) => c.name },
              {
                key: "candidates",
                label: "Candidates",
                value: (c) => c.candidates,
                hideOnMobile: true,
              },
              {
                key: "companies",
                label: "Company targets",
                value: (c) => c.companies,
                hideOnMobile: true,
              },
              {
                key: "consultancies",
                label: "Consultancy targets",
                value: (c) => c.consultancies,
                hideOnMobile: true,
              },
              {
                key: "delivered",
                label: "Delivery status",
                value: (c) => c.delivered,
                render: (c) => (
                  <span className="block w-28">
                    <span className="mb-1 block text-xs text-muted-foreground">
                      {c.delivered}% delivered
                    </span>
                    <MeterBar value={c.delivered} tone="teal" />
                  </span>
                ),
                hideOnMobile: true,
              },
              {
                key: "responses",
                label: "Responses",
                value: (c) => c.responses,
                hideOnMobile: true,
              },
              {
                key: "status",
                label: "Status",
                value: (c) => c.status,
                render: (c) => <StatusBadge status={c.status} />,
                filterable: true,
              },
            ]}
          />
        </TabsContent>
        <TabsContent value="candidates">
          <Async query={candidates} loading={<LoadingRows />}>
            {(all) => (
              <DataTable
                rows={all}
                searchPlaceholder="Search candidates"
                columns={[
                  { key: "name", label: "Candidate", value: (c) => c.name },
                  {
                    key: "city",
                    label: "City",
                    value: (c) => c.city,
                    filterable: true,
                    hideOnMobile: true,
                  },
                  {
                    key: "role",
                    label: "Target role",
                    value: (c) => c.appliedFor,
                    hideOnMobile: true,
                  },
                  {
                    key: "consent",
                    label: "Sharing consent",
                    value: (c) => (c.cvConsent ? "Consent given" : "No consent"),
                    render: (c) => <StatusBadge status={c.cvConsent ? "Verified" : "Pending"} />,
                    filterable: true,
                  },
                ]}
              />
            )}
          </Async>
        </TabsContent>
        <TabsContent value="targets">
          <Async query={items} loading={<LoadingRows />}>
            {(all) => (
              <DataTable
                rows={all}
                searchPlaceholder="Search targets"
                columns={[
                  { key: "target", label: "Target", value: (i) => i.target },
                  {
                    key: "type",
                    label: "Type",
                    value: (i) => i.targetType,
                    filterable: true,
                    hideOnMobile: true,
                  },
                  {
                    key: "date",
                    label: "Outreach date",
                    value: (i) => i.sharedOn,
                    render: (i) => formatDate(i.sharedOn),
                    hideOnMobile: true,
                  },
                  {
                    key: "status",
                    label: "Delivery status",
                    value: (i) => i.status,
                    render: (i) => <StatusBadge status={i.status} />,
                    filterable: true,
                  },
                  {
                    key: "response",
                    label: "Response tracking",
                    value: (i) => i.response ?? "No response yet",
                    hideOnMobile: true,
                  },
                ]}
              />
            )}
          </Async>
        </TabsContent>
      </Tabs>
    </div>
  );
}

const PLACEMENTS = [
  { id: "candidate-top-banner", name: "Job seeker dashboard — top banner", type: "Banner" },
  { id: "jobs-list-banner", name: "Job search results — banner", type: "Banner" },
  { id: "gigs-list-banner", name: "Gig search results — banner", type: "Banner" },
  { id: "jobs-list-native", name: "Job search results — native", type: "Native" },
  { id: "gigs-list-native", name: "Gig search results — native", type: "Native" },
  { id: "job-detail-native", name: "Job details — native", type: "Native" },
  { id: "community-feed-native", name: "Community feed — native", type: "Native" },
  { id: "community-side-native", name: "Community — side native", type: "Native" },
  { id: "overview-rewarded", name: "Overview — rewarded", type: "Rewarded" },
  { id: "post-apply-interstitial", name: "After applying — interstitial", type: "Interstitial" },
];

export function AdminAdsPage() {
  const [enabled, setEnabled] = useState<Record<string, boolean>>(
    Object.fromEntries(PLACEMENTS.map((p) => [p.id, true])),
  );
  const [frequency, setFrequency] = useState(3);
  const [dailyRewards, setDailyRewards] = useState(5);
  const [reward, setReward] = useState("1 extra job application");
  const [adFree, setAdFree] = useState<Record<string, boolean>>(
    Object.fromEntries(PLANS.map((p) => [p.id, p.adFree])),
  );
  return (
    <div className="space-y-6">
      <PageHeader
        title="Ad Management"
        description="Configure where ad placements appear and who never sees them."
      />
      <IllustrativeNote>
        Configuration only. Ads are served by the AdMob SDK in the native Android app — the web app
        shows labelled placeholders, never ads. App-open and app-close ads are not used.
      </IllustrativeNote>
      <Panel title="Ad placement configuration">
        <ul className="space-y-3">
          {PLACEMENTS.map((p) => (
            <li
              key={p.id}
              className="grid gap-3 rounded-xl border border-border p-4 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center"
            >
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground">{p.name}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {p.type} · slot id {p.id}
                </p>
              </div>
              <StatusBadge status={enabled[p.id] ? "Active" : "Paused"} />
              <Switch
                aria-label={`Enable ${p.name}`}
                checked={enabled[p.id] ?? false}
                onCheckedChange={(v) => setEnabled((e) => ({ ...e, [p.id]: v }))}
              />
            </li>
          ))}
        </ul>
      </Panel>
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Frequency controls">
          <Label className="mb-2 flex justify-between">
            <span>Show an interstitial after every</span>
            <span className="text-muted-foreground">{frequency} applications</span>
          </Label>
          <Slider
            aria-label="Interstitial frequency"
            min={2}
            max={10}
            step={1}
            value={[frequency]}
            onValueChange={([v]) => setFrequency(v ?? 3)}
          />
          <Label className="mb-2 mt-6 flex justify-between">
            <span>Rewarded ads per user per day</span>
            <span className="text-muted-foreground">{dailyRewards}</span>
          </Label>
          <Slider
            aria-label="Rewarded ads per day"
            min={0}
            max={20}
            step={1}
            value={[dailyRewards]}
            onValueChange={([v]) => setDailyRewards(v ?? 5)}
          />
        </Panel>
        <Panel title="Reward settings" description="Shown to the user before a rewarded ad plays.">
          <FilterSelect
            label="Reward for one rewarded ad"
            includeAll={false}
            value={reward}
            options={["1 extra job application", "1 AI resume review", "1 mock interview session"]}
            onChange={setReward}
          />
          <p className="mt-3 rounded-lg bg-muted px-3 py-2 text-sm text-muted-foreground">
            Users will see: “Reward for watching one short ad: {reward}”.
          </p>
        </Panel>
      </div>
      <Panel title="Ad-free membership configuration">
        <ul className="grid gap-3 sm:grid-cols-2">
          {PLANS.map((p) => (
            <li key={p.id}>
              <Toggle
                id={`adfree-${p.id}`}
                label={p.name}
                hint={adFree[p.id] ? "Ad-free" : "Ad-supported"}
                checked={adFree[p.id] ?? false}
                onChange={(v) => setAdFree((a) => ({ ...a, [p.id]: v }))}
              />
            </li>
          ))}
        </ul>
        {PLANS.some((p) => p.price > 0 && !adFree[p.id]) && (
          <p role="alert" className="mt-3 rounded-lg bg-warning/10 px-3 py-2 text-sm text-warning">
            Every paid plan is promised as ad-free. Turn ad-free back on for paid plans before
            saving.
          </p>
        )}
      </Panel>
      <SaveBar what="ad settings" />
    </div>
  );
}

const MODELS: Record<string, string[]> = {
  "Provider A (placeholder)": ["Fast model", "Balanced model", "Most capable model"],
  "Provider B (placeholder)": ["Standard", "Large"],
  "Self-hosted (placeholder)": ["Custom model"],
};
const AI_FEATURES = [
  "AI Job Agent chat",
  "Resume optimization",
  "Cover letter assistance",
  "Interview simulator feedback",
  "Career diagnosis",
  "Job matching",
];

export function AdminAiPage() {
  const [provider, setProvider] = useState("Provider A (placeholder)");
  const [model, setModel] = useState("Balanced model");
  const [limits, setLimits] = useState({ free: 10, paid: 100 });
  const [features, setFeatures] = useState<Record<string, boolean>>(
    Object.fromEntries(AI_FEATURES.map((f) => [f, true])),
  );
  const usage = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map((label, i) => ({
    label,
    value: 18 + i * 7,
    secondary: 4 + i * 2,
  }));
  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Management"
        description="Choose the AI provider and model, set usage limits and watch usage and cost."
      />
      {env.useMocks && (
        <IllustrativeNote>
          Configuration interface only. No AI provider is connected, and usage and cost figures are
          samples.
        </IllustrativeNote>
      )}
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="AI provider settings">
          <div className="grid gap-4 sm:grid-cols-2">
            <FilterSelect
              label="Provider"
              includeAll={false}
              value={provider}
              options={Object.keys(MODELS)}
              onChange={(v) => {
                setProvider(v);
                setModel(MODELS[v]?.[0] ?? "");
              }}
            />
            <FilterSelect
              label="Model selection"
              includeAll={false}
              value={model}
              options={MODELS[provider] ?? []}
              onChange={setModel}
            />
          </div>
          <div className="mt-4 space-y-1.5">
            <Label htmlFor="ai-key">API key</Label>
            <Input
              id="ai-key"
              className="bg-card"
              disabled
              placeholder="Stored securely on the backend — never entered here"
            />
          </div>
          <h3 className="mb-2 mt-5 text-sm font-semibold text-foreground">Features using AI</h3>
          <ul className="space-y-2">
            {AI_FEATURES.map((f) => (
              <li key={f}>
                <Toggle
                  id={`ai-${f}`}
                  label={f}
                  checked={features[f] ?? false}
                  onChange={(v) => setFeatures((s) => ({ ...s, [f]: v }))}
                />
              </li>
            ))}
          </ul>
        </Panel>
        <div className="space-y-6">
          <Panel title="Usage limits">
            <Label className="mb-2 flex justify-between">
              <span>Free users — AI requests per day</span>
              <span className="text-muted-foreground">{limits.free}</span>
            </Label>
            <Slider
              aria-label="Free user daily AI requests"
              min={0}
              max={50}
              step={5}
              value={[limits.free]}
              onValueChange={([v]) => setLimits((l) => ({ ...l, free: v ?? 10 }))}
            />
            <Label className="mb-2 mt-6 flex justify-between">
              <span>Paid members — AI requests per day</span>
              <span className="text-muted-foreground">{limits.paid}</span>
            </Label>
            <Slider
              aria-label="Paid member daily AI requests"
              min={20}
              max={500}
              step={20}
              value={[limits.paid]}
              onValueChange={([v]) => setLimits((l) => ({ ...l, paid: v ?? 100 }))}
            />
          </Panel>
          <Panel title="Cost dashboard" description="Sample figures">
            <StatGrid className="lg:grid-cols-2">
              <StatCard label="Cost this month" value={formatINR(48200)} tone="warning" />
              <StatCard label="Cost per active user" value={formatINR(3.7)} />
              <StatCard label="Requests this month" value="1,26,400" tone="teal" />
              <StatCard label="Monthly budget used" value="64%" tone="success" />
            </StatGrid>
          </Panel>
        </div>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel
          title="AI usage analytics"
          description="Requests (thousands) from free and paid users"
        >
          <BarsChart data={usage} label="Free users" secondaryLabel="Paid members" />
        </Panel>
        <Panel title="Usage by feature">
          <DonutChart
            data={[
              { label: "Job Agent chat", value: 38 },
              { label: "Resume", value: 22 },
              { label: "Job matching", value: 19 },
              { label: "Interview", value: 13 },
              { label: "Diagnosis", value: 8 },
            ]}
          />
        </Panel>
      </div>
      <SaveBar what="AI settings" />
    </div>
  );
}

export function AdminAnalyticsPage() {
  const growth = useQuery(q.adminGrowth());
  return (
    <div className="space-y-6">
      <PageHeader
        title="Analytics"
        description="Growth, hiring outcomes, gig activity and revenue."
      />
      {env.useMocks && <IllustrativeNote>Illustrative sample analytics, not live data.</IllustrativeNote>}
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Users and paid members">
          <Async query={growth} loading={<LoadingRows count={4} />}>
            {(data) => <TrendChart data={data} label="Users" secondaryLabel="Paid members" />}
          </Async>
        </Panel>
        <Panel title="Hiring funnel">
          <BarsChart
            data={[
              { label: "Applied", value: 41200 },
              { label: "Viewed", value: 22800 },
              { label: "Shortlist", value: 9400 },
              { label: "Interview", value: 5320 },
              { label: "Hired", value: 1184 },
            ]}
            label="Candidates"
          />
        </Panel>
        <Panel title="Revenue by source">
          <DonutChart
            data={[
              { label: "Memberships", value: 58 },
              { label: "Employer plans", value: 24 },
              { label: "Gig commission", value: 12 },
              { label: "Advertising", value: 6 },
            ]}
          />
        </Panel>
        <Panel title="Gig transactions by group">
          <BarsChart
            data={[
              { label: "Microtasks", value: 5200 },
              { label: "Local", value: 1480 },
              { label: "Digital", value: 1260 },
              { label: "Student", value: 700 },
            ]}
            label="Transactions"
          />
        </Panel>
      </div>
    </div>
  );
}

const PLATFORM_FLAGS: [string, string, string][] = [
  ["signups", "Allow new sign-ups", "Turn off to pause registrations."],
  [
    "employerApproval",
    "Require approval for new employers",
    "Employers can post only after verification.",
  ],
  ["gigApproval", "Review gigs before they go live", ""],
  ["communityModeration", "Hold reported community posts for review", ""],
  ["maintenance", "Maintenance mode", "Shows a maintenance notice to all users."],
];

export function AdminSettingsPage() {
  const [flags, setFlags] = useState<Record<string, boolean>>({
    signups: true,
    employerApproval: true,
    gigApproval: true,
    communityModeration: true,
    maintenance: false,
  });
  const [minWithdrawal, setMinWithdrawal] = useState("500");
  const [commission, setCommission] = useState(10);
  const comnexa = useQuery(q.adminComnexa());
  const [apiKey, setApiKey] = useState("");
  const [channel, setChannel] = useState<"sms" | "whatsapp" | "voice">("sms");
  const [enabled, setEnabled] = useState(true);
  const [baseUrl, setBaseUrl] = useState("https://comnexaapi.com/api/v1");
  const saveComnexa = useAction(services.admin.updateComnexaSettings, {
    success: "Comnexa API settings saved",
    invalidate: ["admin"],
    onDone: () => setApiKey(""),
  });

  useEffect(() => {
    if (!comnexa.data) return;
    setChannel(comnexa.data.channel);
    setEnabled(comnexa.data.enabled);
    setBaseUrl(comnexa.data.baseUrl);
  }, [comnexa.data]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Platform Settings"
        description="Rules that apply across the whole platform."
        demo={false}
      />
      <Panel
        title="Comnexa OTP API"
        description="Used for mobile number sign-up and login. The API key stays on the server."
      >
        <Async query={comnexa} loading={<LoadingRows count={3} />}>
          {(settings) => (
            <form
              className="space-y-4"
              onSubmit={(event) => {
                event.preventDefault();
                saveComnexa.mutate({
                  channel,
                  enabled,
                  baseUrl,
                  ...(apiKey.trim() ? { apiKey: apiKey.trim() } : {}),
                });
              }}
            >
              <Toggle
                id="comnexa-enabled"
                label="Enable Comnexa OTP"
                hint="Turn off to pause mobile OTP sending."
                checked={enabled}
                onChange={setEnabled}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <FilterSelect
                  label="OTP channel"
                  includeAll={false}
                  value={channel}
                  options={["sms", "whatsapp", "voice"]}
                  onChange={(value) => setChannel(value as "sms" | "whatsapp" | "voice")}
                />
                <div className="space-y-1.5">
                  <Label htmlFor="comnexa-base">API base URL</Label>
                  <Input
                    id="comnexa-base"
                    className="bg-card"
                    value={baseUrl}
                    onChange={(event) => setBaseUrl(event.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="comnexa-key">API key</Label>
                <Input
                  id="comnexa-key"
                  className="bg-card"
                  type="password"
                  autoComplete="off"
                  placeholder={
                    settings.apiKeySet
                      ? `Saved key ${settings.apiKeyHint}`
                      : "Paste the full Comnexa API key"
                  }
                  value={apiKey}
                  onChange={(event) => setApiKey(event.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  Leave blank to keep the current key. Docs: https://comnexaapi.com/app/docs
                </p>
              </div>
              <div className="flex justify-end">
                <Button type="submit" disabled={saveComnexa.isPending}>
                  Update Comnexa API
                </Button>
              </div>
            </form>
          )}
        </Async>
      </Panel>
      <Panel title="Platform controls">
        <div className="space-y-3">
          {PLATFORM_FLAGS.map(([key, label, hint]) => (
            <Toggle
              key={key}
              id={`pf-${key}`}
              label={label}
              {...(hint ? { hint } : {})}
              checked={flags[key] ?? false}
              onChange={(v) => setFlags((f) => ({ ...f, [key]: v }))}
            />
          ))}
        </div>
      </Panel>
      <Panel title="Wallet and gig rules">
        <div className="grid gap-6 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="min-wd">Minimum withdrawal (₹)</Label>
            <Input
              id="min-wd"
              className="bg-card"
              inputMode="numeric"
              value={minWithdrawal}
              onChange={(e) => setMinWithdrawal(e.target.value.replace(/[^0-9]/g, ""))}
            />
          </div>
          <div>
            <Label className="mb-2 flex justify-between">
              <span>Platform commission on gigs</span>
              <span className="text-muted-foreground">{commission}%</span>
            </Label>
            <Slider
              aria-label="Platform commission"
              min={0}
              max={30}
              step={1}
              value={[commission]}
              onValueChange={([v]) => setCommission(v ?? 10)}
            />
          </div>
        </div>
      </Panel>
      <SaveBar what="platform settings" />
    </div>
  );
}
