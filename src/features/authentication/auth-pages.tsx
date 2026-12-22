import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "@tanstack/react-router";
import { Check, MailCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useAppState } from "@/app/app-state";
import { TextField } from "@/components/forms/fields";
import { AuthLayout } from "@/components/layout/auth-layout";
import { Button } from "@/components/ui/button";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Label } from "@/components/ui/label";
import { ROLES } from "@/constants/roles";
import { notifyBackendNeeded, useAction } from "@/hooks/use-action";
import { cn } from "@/lib/utils";
import { services } from "@/services";
import type { Role } from "@/types";
import { GoogleButton, OrDivider, PreviewNext } from "./auth-parts";

const email = z.string().trim().email("Enter a valid email address").max(200);
const password = z.string().min(8, "Use at least 8 characters").max(72);
const phone = z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a 10-digit Indian mobile number");

const signUpSchema = z.object({ name: z.string().trim().min(2, "Please enter your full name").max(80), email, phone, password });
const loginSchema = z.object({ email, password: z.string().min(1, "Enter your password") });
const forgotSchema = z.object({ email });
const resetSchema = z.object({ password, confirm: z.string() }).refine((v) => v.password === v.confirm, { path: ["confirm"], message: "Passwords do not match" });

export function SignUpPage() {
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(signUpSchema), defaultValues: { name: "", email: "", phone: "", password: "" } });
  const signUp = useAction(services.auth.signUp);
  return (
    <AuthLayout title="Create your account" subtitle="One account for jobs, career tools and gigs.">
      <GoogleButton label="Sign up with Google" />
      <OrDivider />
      <form className="space-y-4" noValidate onSubmit={handleSubmit((values) => signUp.mutate(values))}>
        <TextField label="Full name" autoComplete="name" error={errors.name?.message} {...register("name")} />
        <TextField label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register("email")} />
        <TextField label="Mobile number" inputMode="numeric" autoComplete="tel-national" hint="10 digits, without +91" error={errors.phone?.message} {...register("phone")} />
        <TextField label="Password" type="password" autoComplete="new-password" error={errors.password?.message} {...register("password")} />
        <Button type="submit" className="h-11 w-full" disabled={signUp.isPending}>Create account</Button>
      </form>
      <p className="mt-5 text-center text-sm text-muted-foreground">Already have an account? <Link to="/auth/login" className="font-medium text-primary hover:underline">Log in</Link></p>
      <PreviewNext to="/auth/verify-email" label="Continue to email verification" />
    </AuthLayout>
  );
}

export function LoginPage() {
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(loginSchema), defaultValues: { email: "", password: "" } });
  const signIn = useAction(services.auth.signIn);
  return (
    <AuthLayout title="Welcome back" subtitle="Log in to continue your job search.">
      <GoogleButton label="Sign in with Google" />
      <OrDivider />
      <form className="space-y-4" noValidate onSubmit={handleSubmit((values) => signIn.mutate(values))}>
        <TextField label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register("email")} />
        <TextField label="Password" type="password" autoComplete="current-password" error={errors.password?.message} {...register("password")} />
        <div className="text-right"><Link to="/auth/forgot-password" className="text-sm font-medium text-primary hover:underline">Forgot password?</Link></div>
        <Button type="submit" className="h-11 w-full" disabled={signIn.isPending}>Log in</Button>
      </form>
      <p className="mt-5 text-center text-sm text-muted-foreground">New here? <Link to="/auth/sign-up" className="font-medium text-primary hover:underline">Create an account</Link></p>
      <PreviewNext to="/preview" label="Preview the dashboards without signing in" />
    </AuthLayout>
  );
}

export function ForgotPasswordPage() {
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(forgotSchema), defaultValues: { email: "" } });
  const request = useAction(services.auth.requestPasswordReset);
  return (
    <AuthLayout title="Forgot your password?" subtitle="Enter your email and we'll send a link to reset it.">
      <form className="space-y-4" noValidate onSubmit={handleSubmit((values) => request.mutate(values.email))}>
        <TextField label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register("email")} />
        <Button type="submit" className="h-11 w-full" disabled={request.isPending}>Send reset link</Button>
      </form>
      <p className="mt-5 text-center text-sm"><Link to="/auth/login" className="font-medium text-primary hover:underline">Back to log in</Link></p>
      <PreviewNext to="/auth/reset-password" label="Continue to the reset password screen" />
    </AuthLayout>
  );
}

export function ResetPasswordPage() {
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(resetSchema), defaultValues: { password: "", confirm: "" } });
  const reset = useAction(services.auth.resetPassword);
  return (
    <AuthLayout title="Set a new password" subtitle="Choose a password you haven't used before.">
      <form className="space-y-4" noValidate onSubmit={handleSubmit((values) => reset.mutate(values.password))}>
        <TextField label="New password" type="password" autoComplete="new-password" error={errors.password?.message} {...register("password")} />
        <TextField label="Confirm new password" type="password" autoComplete="new-password" error={errors.confirm?.message} {...register("confirm")} />
        <Button type="submit" className="h-11 w-full" disabled={reset.isPending}>Update password</Button>
      </form>
      <PreviewNext to="/auth/login" label="Back to log in" />
    </AuthLayout>
  );
}

export function VerifyEmailPage() {
  return (
    <AuthLayout title="Check your email" subtitle="We'll send a verification link to the address you signed up with.">
      <div className="surface flex flex-col items-center p-8 text-center">
        <span className="grid size-14 place-items-center rounded-2xl bg-accent text-accent-foreground"><MailCheck className="size-7" /></span>
        <p className="mt-4 text-sm text-muted-foreground">Open the link in the email to confirm your address. It can take a minute to arrive — check your spam folder too.</p>
        <Button variant="outline" className="mt-5" onClick={() => notifyBackendNeeded("Resending the verification email")}>Resend email</Button>
      </div>
      <PreviewNext to="/auth/verify-phone" label="Continue to phone verification" />
    </AuthLayout>
  );
}

const RESEND_SECONDS = 30;

export function VerifyPhonePage() {
  const [code, setCode] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);
  const verify = useAction(services.auth.verifyOtp);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = window.setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [secondsLeft]);

  return (
    <AuthLayout title="Verify your mobile number" subtitle="Enter the 6-digit code sent by SMS to your mobile number.">
      <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); verify.mutate(code); }}>
        <div className="space-y-2">
          <Label htmlFor="otp">One-time password</Label>
          <InputOTP id="otp" maxLength={6} value={code} onChange={setCode} inputMode="numeric" autoComplete="one-time-code">
            <InputOTPGroup>{[0, 1, 2, 3, 4, 5].map((i) => <InputOTPSlot key={i} index={i} className="size-12 text-lg" />)}</InputOTPGroup>
          </InputOTP>
        </div>
        <Button type="submit" className="h-11 w-full" disabled={code.length < 6 || verify.isPending}>Verify</Button>
        <p className="text-center text-sm text-muted-foreground" aria-live="polite">
          {secondsLeft > 0 ? `You can request a new code in ${secondsLeft}s` : (
            <button type="button" className="font-medium text-primary hover:underline" onClick={() => { notifyBackendNeeded("Sending an SMS code"); setSecondsLeft(RESEND_SECONDS); }}>Resend code</button>
          )}
        </p>
      </form>
      <PreviewNext to="/auth/role" label="Continue to choosing your role" />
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
    void navigate({ to: selected === "candidate" ? "/onboarding" : (options.find((r) => r.id === selected)?.home ?? "/preview") });
  };
  return (
    <AuthLayout wide title="How will you use the platform?" subtitle="Choose the option that fits best. You can add another role later.">
      <div role="radiogroup" aria-label="Role" className="grid gap-3 sm:grid-cols-2">
        {options.map((role) => (
          <button key={role.id} type="button" role="radio" aria-checked={selected === role.id} onClick={() => setSelected(role.id)}
            className={cn("surface relative flex flex-col items-start p-5 text-left transition-colors", selected === role.id && "border-primary ring-2 ring-primary/30")}>
            {selected === role.id && <span className="absolute right-4 top-4 grid size-6 place-items-center rounded-full bg-primary text-primary-foreground"><Check className="size-4" /></span>}
            <role.icon className="size-6 text-primary" />
            <span className="mt-3 font-semibold text-foreground">{role.label}</span>
            <span className="mt-1 text-sm text-muted-foreground">{role.description}</span>
          </button>
        ))}
      </div>
      <Button className="mt-6 h-11 w-full sm:w-auto" onClick={proceed}>Continue</Button>
    </AuthLayout>
  );
}
