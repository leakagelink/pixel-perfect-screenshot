import { createFileRoute } from "@tanstack/react-router";
import { AgentPage } from "@/features/ai-career/agent-page";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/candidate/agent")({
  head: () => pageHead("AI Job Agent", "Chat with your career agent."),
  component: RoutePage,
});

function RoutePage() {
  return <AgentPage />;
}
