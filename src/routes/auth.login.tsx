import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { LoginPage } from "@/features/authentication/auth-pages";
import { pageHead } from "@/utils/seo";

const searchSchema = z.object({
  redirect: z.string().optional(),
});

export const Route = createFileRoute("/auth/login")({
  validateSearch: searchSchema,
  head: () => pageHead("Log In", "Log in to your account."),
  component: RoutePage,
});

function RoutePage() {
  const { redirect } = Route.useSearch();
  return <LoginPage {...(redirect ? { redirect } : {})} />;
}
