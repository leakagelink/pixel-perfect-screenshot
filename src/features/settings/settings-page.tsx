import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useAppState } from "@/app/app-state";
import { FilterSelect } from "@/components/common/filter-select";
import { PageHeader, Panel } from "@/components/common/page";
import { TextField } from "@/components/forms/fields";
import { ConfirmDialog } from "@/components/modals/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CITIES } from "@/constants/catalog";
import { PLANS } from "@/constants/plans";
import { env } from "@/config/env";
import { notifyBackendNeeded, useAction } from "@/hooks/use-action";
import { http } from "@/services/api/http-client";
import { sessionStore } from "@/services/api/session";
import type { Role } from "@/types";

const profileSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80),
  email: z.union([z.literal(""), z.string().trim().email("Enter a valid email address")]),
  phone: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Enter a 10-digit Indian mobile number"),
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

const TOGGLES = {
  privacy: [
    [
      "profileVisible",
      "Show my profile to verified employers",
      "Recruiters can find you in candidate search.",
    ],
    ["showSalary", "Show my expected salary on my profile", ""],
    ["showInCommunity", "Show my city on community posts", ""],
  ],
  consent: [
    [
      "cvEmployers",
      "Share my CV with matching verified employers",
      "Used by CV distribution on paid plans.",
    ],
    [
      "cvConsultancies",
      "Share my CV with verified recruitment consultancies",
      "Consultancies can open your CV only while this is on.",
    ],
    ["aiProcessing", "Use my profile for AI career suggestions", ""],
  ],
  notifications: [
    ["email", "Email notifications", ""],
    ["sms", "SMS alerts for interviews and payments", ""],
    ["push", "App push notifications", ""],
  ],
} as const;

/** Shared settings screen. Job seekers see every section; other roles see the account sections. */
export function SettingsPage({ role = "candidate" }: { role?: Role }) {
  const { theme, toggleTheme, planId } = useAppState();
  const isCandidate = role === "candidate";
  const sessionUser = sessionStore.getUser();
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: sessionUser?.name ?? "Ananya Mishra",
      email: sessionUser?.email ?? "",
      phone: sessionUser?.phone ?? "9876543210",
    },
  });
  const saveProfile = useAction(
    (values: { name: string; email: string; phone: string }) =>
      env.useMocks ? Promise.reject(new Error("preview")) : http.patch("/me/profile", values),
    { success: "Profile saved" },
  );
  const [flags, setFlags] = useState<Record<string, boolean>>({
    profileVisible: true,
    showSalary: false,
    showInCommunity: true,
    cvEmployers: true,
    cvConsultancies: false,
    aiProcessing: true,
    email: true,
    sms: true,
    push: false,
  });
  const [language, setLanguage] = useState("English");
  const [city, setCity] = useState("Indore");
  const [workMode, setWorkMode] = useState("Any");
  const [confirmText, setConfirmText] = useState("");
  const plan = PLANS.find((p) => p.id === planId);
  const flag = (key: string) => flags[key] ?? false;
  const setFlag = (key: string) => (value: boolean) => setFlags((f) => ({ ...f, [key]: value }));
  const toggles = (group: keyof typeof TOGGLES) =>
    TOGGLES[group].map(([key, label, hint]) => (
      <ToggleRow
        key={key}
        id={`set-${key}`}
        label={label}
        {...(hint ? { hint } : {})}
        checked={flag(key)}
        onChange={setFlag(key)}
      />
    ));

  return (
    <div className="space-y-5">
      <PageHeader
        title="Settings"
        description="Manage your profile, preferences, privacy and account."
        demo={false}
      />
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
              onSubmit={handleSubmit((values) => {
                if (env.useMocks) notifyBackendNeeded("Saving profile changes");
                else saveProfile.mutate(values);
              })}
            >
              <TextField
                label="Full name"
                autoComplete="name"
                error={errors.name?.message}
                {...register("name")}
              />
              <TextField
                label="Email (optional)"
                type="email"
                autoComplete="email"
                error={errors.email?.message}
                {...register("email")}
              />
              <TextField
                label="Mobile number"
                inputMode="numeric"
                autoComplete="tel-national"
                error={errors.phone?.message}
                {...register("phone")}
              />
              <div className="sm:col-span-2">
                <Button type="submit" disabled={!isDirty}>
                  Save changes
                </Button>
              </div>
            </form>
          </Panel>
          {isCandidate && (
            <Panel title="Resume management" description="Edit your resume and Career Passport.">
              <div className="flex flex-wrap gap-2">
                <Button asChild variant="outline">
                  <Link to="/candidate/resume">Open Resume</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link to="/candidate/passport">Open Career Passport</Link>
                </Button>
              </div>
            </Panel>
          )}
        </TabsContent>
        {isCandidate && (
          <TabsContent value="job">
            <Panel title="Job preferences" description="Used for recommendations and alerts.">
              <div className="grid gap-4 sm:grid-cols-2">
                <FilterSelect
                  label="Preferred city"
                  includeAll={false}
                  value={city}
                  options={CITIES}
                  onChange={setCity}
                />
                <FilterSelect
                  label="Work mode"
                  includeAll={false}
                  value={workMode}
                  options={["Any", "On-site", "Hybrid", "Remote", "Work From Home"]}
                  onChange={setWorkMode}
                />
              </div>
              <div className="mt-4 space-y-3">
                <ToggleRow
                  id="set-gigs"
                  label="Show gigs and microtasks in recommendations"
                  checked={flag("gigs")}
                  onChange={setFlag("gigs")}
                />
                <ToggleRow
                  id="set-alerts"
                  label="Daily job alerts"
                  checked={flag("alerts")}
                  onChange={setFlag("alerts")}
                />
              </div>
            </Panel>
          </TabsContent>
        )}
        <TabsContent value="privacy" className="space-y-5">
          <Panel title="Privacy settings">
            <div className="space-y-3">{toggles("privacy")}</div>
          </Panel>
          <Panel title="Consent management" description="You can withdraw consent at any time.">
            <div className="space-y-3">{toggles("consent")}</div>
          </Panel>
          <Panel title="Advertising" description="Free-plan ads are served by Google AdMob in the Android app.">
            <p className="text-sm text-muted-foreground">
              Paid plans are ad-free. You can limit ad personalisation in Android Settings, under
              Google, then Ads. Read the{" "}
              <Link to="/ads-policy" className="font-medium text-primary underline-offset-4 hover:underline">
                Ads Policy
              </Link>{" "}
              and{" "}
              <Link to="/privacy" className="font-medium text-primary underline-offset-4 hover:underline">
                Privacy Policy
              </Link>
              .
            </p>
          </Panel>
        </TabsContent>
        <TabsContent value="notifications">
          <Panel title="Notification preferences">
            <div className="space-y-3">{toggles("notifications")}</div>
          </Panel>
        </TabsContent>
        <TabsContent value="security">
          <Panel title="Security settings">
            <div className="space-y-3">
              <ToggleRow
                id="set-2fa"
                label="Two-step verification by SMS"
                hint="Ask for a code when signing in on a new device."
                checked={flag("twoFactor")}
                onChange={setFlag("twoFactor")}
              />
              <p className="text-sm text-muted-foreground">
                Sign-in uses a one-time code sent to your mobile number.
              </p>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  onClick={() => notifyBackendNeeded("Signing out of other devices")}
                >
                  Sign out of other devices
                </Button>
              </div>
            </div>
          </Panel>
        </TabsContent>
        <TabsContent value="appearance">
          <Panel title="Language and theme">
            <div className="grid gap-4 sm:grid-cols-2">
              <FilterSelect
                label="Language"
                includeAll={false}
                value={language}
                options={[
                  "English",
                  "हिन्दी (Hindi)",
                  "मराठी (Marathi)",
                  "தமிழ் (Tamil)",
                  "తెలుగు (Telugu)",
                  "বাংলা (Bengali)",
                ]}
                onChange={setLanguage}
              />
              <ToggleRow
                id="set-theme"
                label="Dark mode"
                checked={theme === "dark"}
                onChange={toggleTheme}
              />
            </div>
            {language !== "English" && (
              <p className="mt-3 text-sm text-muted-foreground">
                The interface is currently available in English. Your language preference is saved for later.
              </p>
            )}
          </Panel>
        </TabsContent>
        <TabsContent value="account" className="space-y-5">
          {isCandidate && (
            <Panel
              title="Membership settings"
              description={`Current plan: ${plan?.name ?? "Free"}`}
            >
              <Button asChild variant="outline">
                <Link to="/candidate/membership">Manage membership</Link>
              </Button>
            </Panel>
          )}
          <Panel
            title="Delete account"
            description="This permanently removes your profile, applications and wallet history."
          >
            <div className="max-w-sm space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="delete-confirm">Type DELETE to confirm</Label>
                <Input
                  id="delete-confirm"
                  className="bg-card"
                  value={confirmText}
                  onChange={(e) => setConfirmText(e.target.value)}
                />
              </div>
              <ConfirmDialog
                trigger={
                  <Button variant="destructive" disabled={confirmText !== "DELETE"}>
                    Delete my account
                  </Button>
                }
                title="Delete your account?"
                description="This can't be undone. Your profile, applications and wallet history will be removed."
                confirmLabel="Delete account"
                onConfirm={() => {
                  if (env.useMocks) notifyBackendNeeded("Account deletion");
                  else
                    void http.delete("/me/account").then(() => {
                      sessionStore.clear();
                      window.location.href = "/";
                    });
                  setConfirmText("");
                }}
              />
            </div>
          </Panel>
        </TabsContent>
      </Tabs>
    </div>
  );
}
