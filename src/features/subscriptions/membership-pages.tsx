import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { FileText } from "lucide-react";
import { useState } from "react";
import { useAppState } from "@/app/app-state";
import { PlanCard } from "@/components/cards/plan-card";
import { AdFreeBadge, StatusBadge } from "@/components/common/badges";
import { DetailList, PageHeader, Panel } from "@/components/common/page";
import { Async, EmptyState, LoadingRows } from "@/components/common/states";
import { ConfirmDialog } from "@/components/modals/confirm-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { BRAND } from "@/constants/brand";
import { MEMBERSHIPS_FOR_SALE, PLANS } from "@/constants/plans";
import { PlanComparison } from "@/features/public/info-pages";
import { q } from "@/hooks/queries";
import { useAction } from "@/hooks/use-action";
import { services } from "@/services";
import type { Invoice, Plan, Subscription } from "@/types";
import { formatDate, formatINR } from "@/utils/format";
import {
  acknowledgePlayPurchase,
  isPlayBillingAvailable,
  purchasePlayPlan,
  restorePlayPurchases,
} from "@/utils/play-billing";

const planById = (id: string): Plan => PLANS.find((p) => p.id === id) ?? (PLANS[0] as Plan);

function InvoiceDialog({ invoice, onClose }: { invoice: Invoice | null; onClose: () => void }) {
  return (
    <Dialog open={invoice !== null} onOpenChange={(open) => { if (!open) onClose(); }}>
      {invoice && (
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Invoice {invoice.id}</DialogTitle>
            <DialogDescription>Membership payment record</DialogDescription>
          </DialogHeader>
          <DetailList
            items={[
              ["Plan", invoice.plan],
              ["Date", formatDate(invoice.date)],
              ["Payment method", invoice.method],
              ["Status", <StatusBadge key="s" status={invoice.status} />],
            ]}
          />
          <div className="rounded-xl border border-border p-4 text-sm">
            <div className="flex justify-between text-muted-foreground">
              <span>{invoice.plan} membership</span>
              <span>{formatINR(invoice.amount)}</span>
            </div>
            <div className="mt-2 flex justify-between border-t border-border pt-2 font-semibold text-foreground">
              <span>Total</span>
              <span>{formatINR(invoice.amount)}</span>
            </div>
          </div>
        </DialogContent>
      )}
    </Dialog>
  );
}

export function MembershipPage() {
  const { planId, setPlanId } = useAppState();
  const navigate = useNavigate();
  const invoices = useQuery(q.invoices());
  const subscription = useQuery(q.subscription());
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const current = subscription.data;
  const activePlanId = current?.planId ?? planId;
  const plan = planById(activePlanId);
  const paid = plan.price > 0;
  const cancel = useAction(() => services.subscription.cancel(), {
    invalidate: ["subscription"],
    success: "You are back on the Free plan",
    onDone: () => setPlanId("free"),
  });
  if (!MEMBERSHIPS_FOR_SALE) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Free access"
          description="NearKaam is free. Membership plans are not on sale."
        />
        <Panel title="Your access">
          <p className="text-sm leading-relaxed text-muted-foreground">
            Job search, profile, resume, community and career tools are available without buying a
            plan. The website and Android app do not take membership payments.
          </p>
          <Button asChild className="mt-5">
            <Link to="/candidate/jobs">Find jobs</Link>
          </Button>
        </Panel>
      </div>
    );
  }
  return (
    <div className="space-y-6">
      <PageHeader title="Membership" description="Your plan, validity, payment history and upgrades." />
      <Panel title="Subscription details">
        <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-display text-2xl font-bold text-foreground">{plan.name}</p>
              {plan.adFree && <AdFreeBadge />}
              <StatusBadge status="Active" />
            </div>
            <div className="mt-4">
              <DetailList
                items={[
                  ["Price", paid ? `${formatINR(plan.price)} for ${plan.days} days` : "Free"],
                  [
                    "Expiry status",
                    paid && current?.expiresOn ? `Expires on ${formatDate(current.expiresOn)}` : "No expiry",
                  ],
                  ["Renewal status", paid ? "Buy again after expiry if you want to continue" : "Not applicable"],
                  ["Ads", plan.adFree ? "Ad-free" : "Ad-supported"],
                ]}
              />
            </div>
          </div>
          {paid && (
            <ConfirmDialog
              trigger={<Button variant="outline" className="w-full">Stop using this plan</Button>}
              title="Move back to the Free plan?"
              description="This ends the current paid membership on NearKaam. Google Play refunds, if eligible, are requested from Google Play or by emailing hello@nearkaam.online."
              confirmLabel="Move to Free"
              onConfirm={() => cancel.mutate(undefined as never)}
            />
          )}
        </div>
      </Panel>
      <section>
        <h2 className="mb-4 text-lg font-semibold text-foreground">Upgrade or change plan</h2>
        <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-4">
          {PLANS.map((p) => (
            <PlanCard
              key={p.id}
              plan={p}
              current={p.id === activePlanId}
              action={
                <Button
                  className="w-full"
                  variant={p.id === activePlanId ? "secondary" : p.highlighted ? "default" : "outline"}
                  disabled={p.id === activePlanId || cancel.isPending}
                  onClick={() => {
                    if (p.price === 0) cancel.mutate(undefined as never);
                    else void navigate({ to: "/candidate/checkout", search: { plan: p.id } });
                  }}
                >
                  {p.id === activePlanId ? "Current plan" : p.price > plan.price ? `Upgrade to ${p.name}` : `Switch to ${p.name}`}
                </Button>
              }
            />
          ))}
        </div>
      </section>
      <section>
        <h2 className="mb-4 text-lg font-semibold text-foreground">Plan comparison</h2>
        <PlanComparison />
      </section>
      <Panel title="Payment history">
        <Async
          query={invoices}
          loading={<LoadingRows count={2} />}
          isEmpty={(i) => i.length === 0}
          empty={<EmptyState title="No payments yet" />}
        >
          {(list) => (
            <ul className="divide-y divide-border">
              {list.map((i) => (
                <li key={i.id} className="grid gap-2 py-3 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center">
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {i.plan} · {formatINR(i.amount)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {i.id} · {formatDate(i.date)} · {i.method}
                    </p>
                  </div>
                  <StatusBadge status={i.status} />
                  <Button variant="ghost" size="sm" onClick={() => setInvoice(i)}>
                    <FileText />
                    View invoice
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </Async>
      </Panel>
      <InvoiceDialog invoice={invoice} onClose={() => setInvoice(null)} />
    </div>
  );
}

export function CheckoutPage({ plan: requested }: { plan?: string | undefined }) {
  if (!MEMBERSHIPS_FOR_SALE) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Free access"
          description="NearKaam is free. Membership checkout is not available."
        />
        <Panel title="Your access">
          <p className="text-sm leading-relaxed text-muted-foreground">
            The website and Android app do not take membership payments.
          </p>
          <Button asChild className="mt-5">
            <Link to="/candidate/membership">Back to free access</Link>
          </Button>
        </Panel>
      </div>
    );
  }
  const { planId, setPlanId } = useAppState();
  const fallback = planById(planId).price > 0 ? planId : "plus";
  const plan = planById(
    requested && PLANS.some((p) => p.id === requested && p.price > 0) ? requested : fallback,
  );
  const playReady = isPlayBillingAvailable();
  const pay = useAction(
    async () => {
      const purchase = await purchasePlayPlan(plan.id);
      const subscription = await services.subscription.confirmPlayPurchase(purchase);
      acknowledgePlayPurchase(purchase.purchaseToken);
      return subscription;
    },
    {
      invalidate: ["subscription", "invoices"],
      success: (subscription: Subscription) => `${planById(subscription.planId).name} is now active`,
      onDone: (subscription) => setPlanId(subscription.planId),
    },
  );
  const restore = useAction(
    async () => {
      const purchases = await restorePlayPurchases();
      let subscription: Subscription | null = null;
      for (const purchase of purchases) {
        subscription = await services.subscription.confirmPlayPurchase(purchase);
        acknowledgePlayPurchase(purchase.purchaseToken);
      }
      if (!subscription) throw new Error("No Google Play membership purchase was found to restore.");
      return subscription;
    },
    {
      invalidate: ["subscription", "invoices"],
      success: (subscription: Subscription) => `${planById(subscription.planId).name} is now active`,
      onDone: (subscription) => setPlanId(subscription.planId),
    },
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Checkout"
        description="Paid memberships in the Android app are billed by Google Play."
        demo={false}
      />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <Panel title="Payment method">
          <div className="rounded-xl border border-border p-4">
            <p className="text-sm font-medium text-foreground">Google Play Billing</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Google Play shows the final price and payment methods available on your account. NearKaam
              does not collect card or UPI details for memberships.
            </p>
          </div>
          <div className="mt-5 space-y-3">
            {playReady ? (
              <div className="flex flex-col gap-3 sm:flex-row">
                <Button size="lg" disabled={pay.isPending || restore.isPending} onClick={() => pay.mutate(undefined as never)}>
                  Buy with Google Play · {formatINR(plan.price)}
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  disabled={pay.isPending || restore.isPending}
                  onClick={() => restore.mutate(undefined as never)}
                >
                  Restore Google Play purchase
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  Open the NearKaam Android app to buy this plan with Google Play. This website does
                  not take membership payments.
                </p>
                <Button asChild size="lg" variant="outline">
                  <Link to="/candidate/membership">Back to membership</Link>
                </Button>
              </div>
            )}
            <p className="text-xs text-muted-foreground">
              Questions: {BRAND.supportEmail}. Gig wallet payouts are separate from membership
              purchases.
            </p>
          </div>
        </Panel>
        <Panel title="Order summary">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-semibold text-foreground">{plan.name}</p>
            <AdFreeBadge />
          </div>
          <p className="text-sm text-muted-foreground">Valid for {plan.days} days after activation</p>
          <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
            {plan.includes && <li>{plan.includes}</li>}
            {plan.features.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
          <div className="mt-5 flex justify-between border-t border-border pt-4 font-display text-lg font-bold text-foreground">
            <span>Total</span>
            <span>{formatINR(plan.price)}</span>
          </div>
          <Button asChild variant="link" className="mt-2 h-auto p-0">
            <Link to="/candidate/membership">Choose a different plan</Link>
          </Button>
        </Panel>
      </div>
    </div>
  );
}
