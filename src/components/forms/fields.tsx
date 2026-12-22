import { forwardRef, useId, type ComponentProps, type ReactNode } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

interface FieldShellProps {
  label: string;
  error?: string | undefined;
  hint?: string | undefined;
}

function FieldShell({ id, label, error, hint, children }: FieldShellProps & { id: string; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error ? <p id={`${id}-error`} role="alert" className="text-xs text-destructive">{error}</p> : hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

/** Text input for react-hook-form: `<TextField label="Email" error={errors.email?.message} {...register("email")} />` */
export const TextField = forwardRef<HTMLInputElement, FieldShellProps & ComponentProps<typeof Input>>(
  ({ label, error, hint, className, ...props }, ref) => {
    const id = useId();
    return (
      <FieldShell id={id} label={label} error={error} hint={hint}>
        <Input ref={ref} id={id} aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-error` : undefined} className={cn("bg-card", error && "border-destructive", className)} {...props} />
      </FieldShell>
    );
  },
);
TextField.displayName = "TextField";

export const TextAreaField = forwardRef<HTMLTextAreaElement, FieldShellProps & ComponentProps<typeof Textarea>>(
  ({ label, error, hint, className, ...props }, ref) => {
    const id = useId();
    return (
      <FieldShell id={id} label={label} error={error} hint={hint}>
        <Textarea ref={ref} id={id} aria-invalid={error ? true : undefined} className={cn("bg-card", error && "border-destructive", className)} {...props} />
      </FieldShell>
    );
  },
);
TextAreaField.displayName = "TextAreaField";
