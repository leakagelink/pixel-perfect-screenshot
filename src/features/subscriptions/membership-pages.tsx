import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { CreditCard, FileText, Smartphone } from "lucide-react";
import { useState } from "react";
import { useAppState } from "@/app/app-state";
import { PlanCard } from "@/components/cards/plan-card";
import { AdFreeBadge, IllustrativeNote, StatusBadge } from "@/components/common/badges";
import { DetailList, PageHeader, Panel } from "@/components/common/page";
import { Async, EmptyState, LoadingRows } from "@/components/common/states";
import { ConfirmDialog } from "@/components/modals/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { DEMO_TODAY } from "@/constants/brand";
import { PLANS } from "@/constants/plans";
import { PlanComparison } from "@/features/public/info-pages";
import { q } from "@/hooks/queries";
import { useAction } from "@/hooks/use-action";
import { services } from "@/services";
import type { Invoice, Plan } from "@/types";
import { formatDate, formatINR } from "@/utils/format";

const planById = (id: string): Plan => PLANS.find((p) => p.id === id) ?? (PLANS[0] as Plan);
const expiryFor = (plan: Plan): string => new Date(Date.parse(`${DEMO_TODAY}T00:00:00Z`) + plan.days * 86_400_000).toISOString().slice(0, 10);

function InvoiceDialog({ invoice, onClose }: { invoice: Invoice | null; onClose: () => void }) {
  return (
    <Dialog open={invoice !== null} onOpenChange={(open) => { if (!open) onClose(); }}>
      {invoice && (
        <DialogContent>
          <DialogHeader><DialogTitle>Invoice {invoice.id}</DialogTitle><DialogDescription>Sample invoice layout</DialogDescription></DialogHeader>
          <DetailList items={[["Plan", invoice.plan], ["Date", formatDate(invoice.date)], ["Payment method", invoice.method], ["Status", <StatusBadge key="s" status={invoice.status} />]]} />
          <div className="rounded-xl border border-border p-4 text-sm">
            <div className="flex justify-between text-muted-foreground"><span>{invoice.plan} membership</span><span>{formatINR(invoice.amount)}</span></div>
            <div className="mt-2 flex justify-between border-t border-border pt-2 font-semibold text-foreground"><span>Total</span><span>{formatINR(invoice.amount)}</span></div>
            <p className="mt-2 text-xs text-muted-foreground">Tax breakdown will be shown here once billing is connected.</p>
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
  const [autoRenew, setAutoRenew] = useState(false);
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const plan = planById(planId);
  const paid = plan.price > 0;
  return (
    <div className="space-y-6">
      <PageHeader title="Membership" description="Your plan, renewal, payment history and upgrades." />
      <Panel title="Subscription details">
        <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2"><p className="font-display text-2xl font-bold text-foreground">{plan.name}</p>{plan.adFree && <AdFreeBadge />}<StatusBadge status="Active" /></div>
            <div className="mt-4"><DetailList items={[
              ["Price", paid ? `${formatINR(plan.price)} for ${plan.days} days` : "Free"],
              ["Expiry status", paid ? `Expires on ${formatDate(expiryFor(plan))}` : "No expiry"],
              ["Renewal status", paid ? (autoRenew ? "Renews automatically" : "Will not renew automatically") : "Not applicable"],
              ["Ads", plan.adFree ? "Ad-free" : "Ad-supported"],
            ]} /></div>
          </div>
          {paid && (
            <div className="space-y-3">
              <div className="flex items-center gap-3"><Switch id="auto-renew" checked={autoRenew} onCheckedChange={setAutoRenew} /><Label htmlFor="auto-renew">Auto-renew</Label></div>
              <ConfirmDialog trigger={<Button variant="outline" className="w-full">Cancel membership</Button>} title="Cancel your membership?" description="You'll move to the Free plan in this preview and ads will appear again. Real cancellations and refunds are handled by the backend." confirmLabel="Yes, cancel" onConfirm={() => setPlanId("free")} />
            </div>
          )}
        </div>
        {paid && <div className="mt-4"><IllustrativeNote>This plan was selected in the preview. No payment was taken.</IllustrativeNote></div>}
      </Panel>
      <section>
        <h2 className="mb-4 text-lg font-semibold text-foreground">Upgrade or change plan</h2>
        <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-4">
          {PLANS.map((p) => (
            <PlanCard key={p.id} plan={p} current={p.id === planId} action={
              <Button className="w-full" variant={p.id === planId ? "secondary" : p.highlighted ? "default" : "outline"} disabled={p.id === planId}
                onClick={() => { if (p.price === 0) setPlanId("free"); else void navigate({ to: "/candidate/checkout", search: { plan: p.id } }); }}>
                {p.id === planId ? "Current plan" : p.price > plan.price ? `Upgrade to ${p.name}` : `Switch to ${p.name}`}
              </Button>
            } />
          ))}
        </div>
      </section>
      <section><h2 className="mb-4 text-lg font-semibold text-foreground">Plan comparison</h2><PlanComparison /></section>
      <Panel title="Payment history">
        <Async query={invoices} loading={<LoadingRows count={2} />} isEmpty={(i) => i.length === 0} empty={<EmptyState title="No payments yet" />}>
          {(list) => (
            <ul className="divide-y divide-border">
              {list.map((i) => (
                <li key={i.id} className="grid gap-2 py-3 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center">
                  <div><p className="text-sm font-medium text-foreground">{i.plan} · {formatINR(i.amount)}</p><p className="text-xs text-muted-foreground">{i.id} · {formatDate(i.date)} · {i.method}</p></div>
                  <StatusBadge status={i.status} />
                  <Button variant="ghost" size="sm" onClick={() => setInvoice(i)}><FileText />View invoice</Button>
                </li>
              ))}
            </ul>
          )}
        </Async>
        <div className="mt-3"><IllustrativeNote>Sample invoices.</IllustrativeNote></div>
      </Panel>
      <InvoiceDialog invoice={invoice} onClose={() => setInvoice(null)} />
    </div>
  );
}

export function CheckoutPage({ plan: requested }: { plan?: string | undefined }) {
  const { planId, setPlanId } = useAppState();
  const fallback = planById(planId).price > 0 ? planId : "plus";
  const plan = planById(requested && PLANS.some((p) => p.id === requested && p.price > 0) ? requested : fallback);
  const [method, setMethod] = useState("upi");
  const [activated, setActivated] = useState(false);
  const pay = useAction(services.subscription.checkout);
  return (
    <div className="space-y-6">
      <PageHeader title="Checkout preview" description="Review your plan before paying." demo={false} />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <Panel title="Payment method">
          <RadioGroup value={method} onValueChange={setMethod} className="space-y-3">
            {[{ id: "upi", label: "UPI", hint: "Pay with any UPI app", icon: Smartphone }, { id: "card", label: "Debit or credit card", hint: "Visa, Mastercard, RuPay", icon: CreditCard }].map((m) => (
              <Label key={m.id} htmlFor={`pay-${m.id}`} className="flex cursor-pointer items-center gap-3 rounded-xl border border-border p-4 font-normal has-[[data-state=checked]]:border-primary">
                <RadioGroupItem id={`pay-${m.id}`} value={m.id} /><m.icon className="size-5 text-primary" /><span><span className="block text-sm font-medium text-foreground">{m.label}</span><span className="block text-xs text-muted-foreground">{m.hint}</span></span>
              </Label>
            ))}
          </RadioGroup>
          <div className="mt-5 space-y-3">
            <IllustrativeNote>Payments are not connected in this frontend preview. “Pay” will tell you so; nothing is charged.</IllustrativeNote>
            <div className="flex flex-wrap gap-2">
              <Button size="lg" disabled={pay.isPending} onClick={() => pay.mutate(plan.id)}>Pay {formatINR(plan.price)}</Button>
              <Button size="lg" variant="outline" onClick={() => { setPlanId(plan.id); setActivated(true); }}>Activate in preview without paying</Button>
            </div>
            {activated && <p role="status" className="rounded-lg bg-success/12 px-3 py-2 text-sm text-success">{plan.name} is now selected for this preview — ad placeholders are hidden. <Link to="/candidate/membership" className="font-medium underline">View membership</Link></p>}
          </div>
        </Panel>
        <Panel title="Order summary">
          <div className="flex flex-wrap items-center gap-2"><p className="font-semibold text-foreground">{plan.name}</p><AdFreeBadge /></div>
          <p className="text-sm text-muted-foreground">Valid for {plan.days} days · until {formatDate(expiryFor(plan))}</p>
          <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-muted-foreground">{plan.includes && <li>{plan.includes}</li>}{plan.features.map((f) => <li key={f}>{f}</li>)}</ul>
          <div className="mt-5 flex justify-between border-t border-border pt-4 font-display text-lg font-bold text-foreground"><span>Total</span><span>{formatINR(plan.price)}</span></div>
          <Button asChild variant="link" className="mt-2 h-auto p-0"><Link to="/candidate/membership">Choose a different plan</Link></Button>
        </Panel>
      </div>
    </div>
  );
}
