import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useAppState } from "@/app/app-state";
import { FilterSelect } from "@/components/common/filter-select";
import { PageHeader, Panel } from "@/components/common/page";
import { Async, LoadingRows } from "@/components/common/states";
import { TextField } from "@/components/forms/fields";
import { ConfirmDialog } from "@/components/modals/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CITIES } from "@/constants/catalog";
import { q } from "@/hooks/queries";
import { useAction } from "@/hooks/use-action";
import { useLogout } from "@/hooks/use-session";
import { services } from "@/services";
import type { AccountSettings, Role } from "@/types";

const profileSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80),
  email: z.union([z.literal(""), z.string().trim().email("Enter a valid email address")]),
});

function ToggleRow({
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
  onChange: (value: boolean) => void;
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

/** Shared settings screen. Job seekers see every section; other roles see the account sections. */
export function SettingsPage({ role = "candidate" }: { role?: Role }) {
  const settings = useQuery(q.account());
  return (
    <div className="space-y-5">
      <PageHeader title="Settings" description="Manage your profile, preferences, privacy and account." demo={false} />
      <Async query={settings} loading={<LoadingRows />}>
        {(data) => <SettingsForm role={role} initial={data} />}
      </Async>
    </div>
  );
}

function SettingsForm({ role, initial }: { role: Role; initial: AccountSettings }) {
  const { theme, toggleTheme } = useAppState();
  const isCandidate = role === "candidate";
  const logout = useLogout();
  const [form, setForm] = useState(initial);
  const [confirmText, setConfirmText] = useState("");
  useEffect(() => setForm(initial), [initial]);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: initial.name, email: initial.email },
  });
  const save = useAction(services.account.updateSettings, { invalidate: ["account"], success: "Settings saved" });
  const remove = useAction(() => services.account.deleteAccount(), {
    success: "Account deleted",
    onDone: () => {
      window.location.href = "/";
    },
  });
  const patch = (input: Partial<AccountSettings>) => {
    setForm((current) => ({ ...current, ...input }));
    save.mutate(input);
  };

  return (
    <Tabs defaultValue="profile">
      <TabsList className="no-scrollbar h-auto max-w-full justify-start overflow-x-auto">
        <TabsTrigger value="profile">Profile</TabsTrigger>
        {isCandidate && <TabsTrigger value="job">Job preferences</TabsTrigger>}
        <TabsTrigger value="privacy">Privacy & consent</TabsTrigger>
        <TabsTrigger value="notifications">Notifications</TabsTrigger>
        <TabsTrigger value="security">Security</TabsTrigger>
        <TabsTrigger value="appearance">Language & theme</TabsTrigger>
        <TabsTrigger value="account">Account</TabsTrigger>
      </TabsList>
      <TabsContent value="profile" className="space-y-5">
        <Panel title="Personal information">
          <form
            className="grid gap-4 sm:grid-cols-2"
            noValidate
            onSubmit={handleSubmit((values) => save.mutate({ name: values.name, email: values.email }))}
          >
            <TextField label="Full name" autoComplete="name" error={errors.name?.message} {...register("name")} />
            <TextField label="Email (optional)" type="email" autoComplete="email" error={errors.email?.message} {...register("email")} />
            <TextField label="Mobile number" value={form.phone} readOnly hint="Your mobile number is your login and cannot be changed here." />
            <div className="sm:col-span-2">
              <Button type="submit" disabled={save.isPending}>Save changes</Button>
            </div>
          </form>
        </Panel>
        {isCandidate && (
          <Panel title="Resume management" description="Edit your resume and Career Passport.">
            <div className="flex flex-wrap gap-2">
              <Button asChild variant="outline"><Link to="/candidate/resume">Open Resume</Link></Button>
              <Button asChild variant="outline"><Link to="/candidate/passport">Open Career Passport</Link></Button>
            </div>
          </Panel>
        )}
      </TabsContent>
      {isCandidate && (
        <TabsContent value="job">
          <Panel title="Job preferences" description="Used for recommendations and alerts.">
            <div className="grid gap-4 sm:grid-cols-2">
              <FilterSelect label="Preferred city" includeAll={false} value={form.city || CITIES[0]} options={CITIES} onChange={(city) => patch({ city })} />
              <FilterSelect label="Work mode" includeAll={false} value={form.workMode} options={["Any", "On-site", "Hybrid", "Remote", "Work From Home"]} onChange={(workMode) => patch({ workMode })} />
            </div>
            <div className="mt-4 space-y-3">
              <ToggleRow id="set-gigs" label="Show gigs and microtasks in recommendations" checked={form.openToGigs} onChange={(openToGigs) => patch({ openToGigs })} />
              <ToggleRow id="set-alerts" label="Job alerts for my city" hint="Needs a city on your profile." checked={form.jobAlerts} onChange={(jobAlerts) => patch({ jobAlerts })} />
            </div>
          </Panel>
        </TabsContent>
      )}
      <TabsContent value="privacy" className="space-y-5">
        <Panel title="Privacy settings">
          <div className="space-y-3">
            <ToggleRow id="set-visible" label="Show my profile to verified employers" hint="Recruiters can find you in candidate search." checked={form.profileVisible} onChange={(profileVisible) => patch({ profileVisible })} />
            <ToggleRow id="set-salary" label="Show my expected salary on my profile" checked={form.showSalary} onChange={(showSalary) => patch({ showSalary })} />
            <ToggleRow id="set-city" label="Show my city on community posts" checked={form.showCityInCommunity} onChange={(showCityInCommunity) => patch({ showCityInCommunity })} />
          </div>
        </Panel>
        <Panel title="Consent management" description="You can withdraw consent at any time.">
          <div className="space-y-3">
            <ToggleRow id="set-cv-emp" label="Share my CV with matching verified employers" hint="Employers always see CVs of people who applied to their jobs." checked={form.cvEmployers} onChange={(cvEmployers) => patch({ cvEmployers })} />
            <ToggleRow id="set-cv-con" label="Share my CV with verified recruitment consultancies" hint="Consultancies can open your CV only while this is on." checked={form.cvConsultancies} onChange={(cvConsultancies) => patch({ cvConsultancies })} />
            <ToggleRow id="set-ai" label="Use my profile for AI career suggestions" checked={form.aiProcessing} onChange={(aiProcessing) => patch({ aiProcessing })} />
          </div>
        </Panel>
        <Panel title="Advertising" description="Ads are served by Google AdMob in the Android app.">
          <p className="text-sm text-muted-foreground">
            NearKaam is free and may show ads. You can limit ad personalisation in Android Settings, under Google, then Ads. Read the{" "}
            <Link to="/ads-policy" className="font-medium text-primary underline-offset-4 hover:underline">Ads Policy</Link>{" "}
            and{" "}
            <Link to="/privacy" className="font-medium text-primary underline-offset-4 hover:underline">Privacy Policy</Link>.
          </p>
        </Panel>
      </TabsContent>
      <TabsContent value="notifications">
        <Panel title="Notification preferences">
          <ToggleRow id="set-inapp" label="In-app notifications" hint="Payment and support updates always arrive." checked={form.inAppNotifications} onChange={(inAppNotifications) => patch({ inAppNotifications })} />
        </Panel>
      </TabsContent>
      <TabsContent value="security">
        <Panel title="Security settings">
          <p className="text-sm text-muted-foreground">Sign-in uses a one-time code sent to your mobile number.</p>
          <div className="mt-4">
            <Button variant="outline" onClick={() => void logout()}>Sign out</Button>
          </div>
        </Panel>
      </TabsContent>
      <TabsContent value="appearance">
        <Panel title="Language and theme">
          <ToggleRow id="set-theme" label="Dark mode" checked={theme === "dark"} onChange={toggleTheme} />
          <p className="mt-3 text-sm text-muted-foreground">The interface is currently available in English.</p>
        </Panel>
      </TabsContent>
      <TabsContent value="account" className="space-y-5">
        {isCandidate && (
          <Panel title="Access" description="NearKaam is free. Membership plans are not on sale.">
            <Button asChild variant="outline"><Link to="/candidate/membership">View free access</Link></Button>
          </Panel>
        )}
        <Panel title="Delete account" description="This permanently removes your profile, applications and wallet history.">
          <div className="max-w-sm space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="delete-confirm">Type DELETE to confirm</Label>
              <Input id="delete-confirm" className="bg-card" value={confirmText} onChange={(e) => setConfirmText(e.target.value)} />
            </div>
            <ConfirmDialog
              trigger={<Button variant="destructive" disabled={confirmText !== "DELETE" || remove.isPending}>Delete my account</Button>}
              title="Delete your account?"
              description="This can't be undone. Your profile, applications and wallet history will be removed."
              confirmLabel="Delete account"
              onConfirm={() => {
                remove.mutate(undefined);
                setConfirmText("");
              }}
            />
          </div>
        </Panel>
      </TabsContent>
    </Tabs>
  );
}
