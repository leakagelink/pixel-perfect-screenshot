import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useAppState } from "@/app/app-state";
import { TextField } from "@/components/forms/fields";
import { AuthLayout } from "@/components/layout/auth-layout";
import { Button } from "@/components/ui/button";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Label } from "@/components/ui/label";
import { env } from "@/config/env";
import { ROLES, roleMeta } from "@/constants/roles";
import { useAction } from "@/hooks/use-action";
import { cn } from "@/lib/utils";
import { services } from "@/services";
import { sessionStore } from "@/services/api/session";
import type { Role } from "@/types";
import { safePostLoginPath } from "@/utils/auth-redirect";
import { normalizeLoginPhone } from "@/utils/review-login";
import { GoogleButton, OrDivider, PreviewNext } from "./auth-parts";

const phone = z
  .string()
  .trim()
  .refine((value) => /^[6-9]\d{9}$/.test(normalizeLoginPhone(value)), "Enter a 10-digit Indian mobile number")
  .transform((value) => normalizeLoginPhone(value));

const signUpSchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name").max(80),
  phone,
});
const loginSchema = z.object({ phone });

export function SignUpPage() {
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(signUpSchema),
    defaultValues: { name: "", phone: "" },
  });
  const { setRole, setPlanId } = useAppState();
  const sendOtp = useAction(services.auth.sendOtp, {
    success: (result) => (result.skipOtp ? "Signed in" : "OTP sent to your mobile number"),
  });
  return (
    <AuthLayout
      title="Create your account"
      subtitle="Sign up with your mobile number. We will send a one-time code."
    >
      <GoogleButton label="Sign up with Google" />
      <OrDivider />
      <form
        className="space-y-4"
        noValidate
        onSubmit={handleSubmit((values) =>
          sendOtp.mutate(
            { ...values, intent: "signup" },
            {
              onSuccess: (result) => {
                if (result.skipOtp) {
                  const user = sessionStore.getUser();
                  if (user) {
                    setRole(user.role);
                    setPlanId(user.planId);
                  }
                  void navigate({ href: "/candidate" });
                  return;
                }
                void navigate({
                  to: "/auth/verify-phone",
                  search: { phone: values.phone, intent: "signup", name: values.name },
                });
              },
            },
          ),
        )}
      >
        <TextField
          label="Full name"
          autoComplete="name"
          error={errors.name?.message}
          {...register("name")}
        />
        <TextField
          label="Mobile number"
          inputMode="numeric"
          autoComplete="tel-national"
          hint="10 digits, without +91"
          error={errors.phone?.message}
          {...register("phone")}
        />
        <Button type="submit" className="h-11 w-full" disabled={sendOtp.isPending}>
          Send OTP
        </Button>
      </form>
      <p className="mt-5 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link to="/auth/login" className="font-medium text-primary hover:underline">
          Log in
        </Link>
      </p>
    </AuthLayout>
  );
}

export function LoginPage({ redirect }: { redirect?: string }) {
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(loginSchema), defaultValues: { phone: "" } });
  const { setRole, setPlanId } = useAppState();
  const sendOtp = useAction(services.auth.sendOtp, {
    success: (result) => (result.skipOtp ? "Signed in" : "OTP sent to your mobile number"),
  });
  return (
    <AuthLayout title="Welcome back" subtitle="Log in with your mobile number and OTP.">
      <GoogleButton label="Sign in with Google" />
      <OrDivider />
      <form
        className="space-y-4"
        noValidate
        onSubmit={handleSubmit((values) =>
          sendOtp.mutate(
            { ...values, intent: "login" },
            {
              onSuccess: (result) => {
                if (result.skipOtp) {
                  const user = sessionStore.getUser();
                  if (user) {
                    setRole(user.role);
                    setPlanId(user.planId);
                  }
                  void navigate({ href: safePostLoginPath(redirect, "/candidate") });
                  return;
                }
                void navigate({
                  to: "/auth/verify-phone",
                  search: {
                    phone: values.phone,
                    intent: "login",
                    ...(redirect ? { redirect } : {}),
                  },
                });
              },
            },
          ),
        )}
      >
        <TextField
          label="Mobile number"
          inputMode="numeric"
          autoComplete="tel-national"
          hint="10 digits, without +91"
          error={errors.phone?.message}
          {...register("phone")}
        />
        <Button type="submit" className="h-11 w-full" disabled={sendOtp.isPending}>
          Send OTP
        </Button>
      </form>
      <p className="mt-5 text-center text-sm text-muted-foreground">
        New here?{" "}
        <Link to="/auth/sign-up" className="font-medium text-primary hover:underline">
          Create an account
        </Link>
      </p>
      {env.useMocks && (
        <PreviewNext to="/preview" label="Preview the dashboards without signing in" />
      )}
    </AuthLayout>
  );
}

export function ForgotPasswordPage() {
  return (
    <AuthLayout title="Log in with OTP" subtitle="Email login has been replaced with mobile OTP.">
      <Button asChild className="h-11 w-full">
        <Link to="/auth/login">Continue to mobile login</Link>
      </Button>
    </AuthLayout>
  );
}

export function ResetPasswordPage() {
  return (
    <AuthLayout
      title="Log in with OTP"
      subtitle="Passwords are no longer used. Sign in with your mobile number."
    >
      <Button asChild className="h-11 w-full">
        <Link to="/auth/login">Continue to mobile login</Link>
      </Button>
    </AuthLayout>
  );
}

export function VerifyEmailPage() {
  return (
    <AuthLayout
      title="Verify your mobile number"
      subtitle="Accounts now use mobile OTP instead of email."
    >
      <Button asChild className="h-11 w-full">
        <Link to="/auth/sign-up">Continue to mobile sign up</Link>
      </Button>
    </AuthLayout>
  );
}

const RESEND_SECONDS = 30;

export function VerifyPhonePage({
  phone: phoneNumber,
  intent,
  name,
  redirect,
}: {
  phone: string;
  intent: "login" | "signup";
  name?: string;
  redirect?: string;
}) {
  const [code, setCode] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);
  const [previewCode, setPreviewCode] = useState(env.useMocks ? "123456" : "");
  const navigate = useNavigate();
  const { setRole, setPlanId } = useAppState();
  const verify = useAction(services.auth.verifyOtp, {
    success: intent === "signup" ? "Account created" : "Signed in",
    onDone: () => {
      const user = sessionStore.getUser();
      if (!user) return;
      setRole(user.role);
      setPlanId(user.planId);
      const fallback = intent === "signup" ? "/auth/role" : roleMeta(user.role).home;
      const next = intent === "signup" ? fallback : safePostLoginPath(redirect, fallback);
      void navigate({ href: next });
    },
  });
  const resend = useAction(services.auth.sendOtp, {
    success: "OTP sent again",
    onDone: (result) => {
      if (result.previewCode) setPreviewCode(result.previewCode);
      setSecondsLeft(RESEND_SECONDS);
    },
  });

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = window.setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [secondsLeft]);

  if (!/^[6-9]\d{9}$/.test(normalizeLoginPhone(phoneNumber))) {
    return (
      <AuthLayout
        title="Verify your mobile number"
        subtitle="Start from login or sign up to receive an OTP."
      >
        <Button asChild className="h-11 w-full">
          <Link to="/auth/login">Go to log in</Link>
        </Button>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Verify your mobile number"
      subtitle={`Enter the 6-digit code sent to ${phoneNumber}.`}
    >
      <form
        className="space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          verify.mutate({ phone: phoneNumber, code, intent, ...(name ? { name } : {}) });
        }}
      >
        <div className="space-y-2">
          <Label htmlFor="otp">One-time password</Label>
          <InputOTP
            id="otp"
            maxLength={6}
            value={code}
            onChange={setCode}
            inputMode="numeric"
            autoComplete="one-time-code"
          >
            <InputOTPGroup>
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <InputOTPSlot key={i} index={i} className="size-12 text-lg" />
              ))}
            </InputOTPGroup>
          </InputOTP>
        </div>
        {previewCode && (
          <p className="text-center text-sm text-muted-foreground">Preview OTP: {previewCode}</p>
        )}
        <Button
          type="submit"
          className="h-11 w-full"
          disabled={code.length < 6 || verify.isPending}
        >
          Verify
        </Button>
        <p className="text-center text-sm text-muted-foreground" aria-live="polite">
          {secondsLeft > 0 ? (
            `You can request a new code in ${secondsLeft}s`
          ) : (
            <button
              type="button"
              className="font-medium text-primary hover:underline"
              onClick={() =>
                resend.mutate({ phone: phoneNumber, intent, ...(name ? { name } : {}) })
              }
            >
              Resend code
            </button>
          )}
        </p>
      </form>
    </AuthLayout>
  );
}

const SELECTABLE: Role[] = ["candidate", "employer", "consultancy", "publisher"];

export function RoleSelectPage() {
  const { setRole } = useAppState();
  const navigate = useNavigate();
  const [selected, setSelected] = useState<Role>("candidate");
  const options = ROLES.filter((r) => SELECTABLE.includes(r.id));
  const proceed = () => {
    setRole(selected);
    if (!env.useMocks) {
      void fetch(`${env.apiBaseUrl}/auth/role`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${sessionStore.getAccessToken() ?? ""}`,
        },
        body: JSON.stringify({ role: selected }),
      });
    }
    void navigate({
      to:
        selected === "candidate"
          ? "/onboarding"
          : (options.find((r) => r.id === selected)?.home ?? "/preview"),
    });
  };
  return (
    <AuthLayout
      wide
      title="How will you use the platform?"
      subtitle="Choose the option that fits best. You can add another role later."
    >
      <div role="radiogroup" aria-label="Role" className="grid gap-3 sm:grid-cols-2">
        {options.map((role) => (
          <button
            key={role.id}
            type="button"
            role="radio"
            aria-checked={selected === role.id}
            onClick={() => setSelected(role.id)}
            className={cn(
              "surface relative flex flex-col items-start p-5 text-left transition-colors",
              selected === role.id && "border-primary ring-2 ring-primary/30",
            )}
          >
            {selected === role.id && (
              <span className="absolute right-4 top-4 grid size-6 place-items-center rounded-full bg-primary text-primary-foreground">
                <Check className="size-4" />
              </span>
            )}
            <role.icon className="size-6 text-primary" />
            <span className="mt-3 font-semibold text-foreground">{role.label}</span>
            <span className="mt-1 text-sm text-muted-foreground">{role.description}</span>
          </button>
        ))}
      </div>
      <Button className="mt-6 h-11 w-full sm:w-auto" onClick={proceed}>
        Continue
      </Button>
    </AuthLayout>
  );
}
