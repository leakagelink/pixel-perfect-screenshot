import { createFileRoute } from "@tanstack/react-router";
import { DeleteAccountPage } from "@/features/public/info-pages";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/delete-account")({
  head: () => pageHead("Delete account", "How to delete a NearKaam account."),
  component: DeleteAccountPage,
});
