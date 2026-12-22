import { createFileRoute } from "@tanstack/react-router";
import { InterviewSimulatorPage } from "@/features/career/interview-page";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/candidate/interview")({
  head: () => pageHead("AI Interview Simulator", "Practise interviews with a timer and feedback."),
  component: RoutePage,
});

function RoutePage() {
  return <InterviewSimulatorPage />;
}
