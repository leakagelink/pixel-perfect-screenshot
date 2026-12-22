import { createFileRoute } from "@tanstack/react-router";
import { WalletPage } from "@/features/wallet/wallet-page";
import { pageHead } from "@/utils/seo";

export const Route = createFileRoute("/candidate/wallet")({
  head: () => pageHead("My Wallet", "Earnings, transactions and withdrawals."),
  component: RoutePage,
});

function RoutePage() {
  return <WalletPage />;
}
