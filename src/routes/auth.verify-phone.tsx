import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { VerifyPhonePage } from "@/features/authentication/auth-pages";
import { pageHead } from "@/utils/seo";

const searchSchema = z.object({
  phone: z.union([z.string(), z.number()]).optional().transform((value) => (value == null ? "" : String(value))),
  intent: z.enum(["login", "signup"]).optional().default("login"),
  name: z.string().optional(),
  redirect: z.string().optional(),
});

export const Route = createFileRoute("/auth/verify-phone")({
  validateSearch: searchSchema,
  head: () => pageHead("Verify Phone", "Confirm your mobile number with an OTP."),
  component: RoutePage,
});

function RoutePage() {
  const { phone, intent, name, redirect } = Route.useSearch();
  return (
    <VerifyPhonePage
      phone={phone}
      intent={intent}
      {...(name ? { name } : {})}
      {...(redirect ? { redirect } : {})}
    />
  );
}
