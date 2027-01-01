import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { ArrowDownLeft, ArrowUpRight, BadgeIndianRupee, Hourglass, Landmark, Wallet } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { TrendChart } from "@/components/charts/charts";
import { IllustrativeNote, StatusBadge } from "@/components/common/badges";
import { FilterSelect } from "@/components/common/filter-select";
import { PageHeader, Panel, StatCard, StatGrid } from "@/components/common/page";
import { Pager } from "@/components/common/pager";
import { Async, EmptyState, LoadingRows } from "@/components/common/states";
import { TextField } from "@/components/forms/fields";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { env } from "@/config/env";
import { q } from "@/hooks/queries";
import { useAction } from "@/hooks/use-action";
import { paginate } from "@/hooks/use-pagination";
import { services } from "@/services";
import { ALL } from "@/utils/filters";
import { formatDate, formatINR } from "@/utils/format";

export const MIN_WITHDRAWAL = 500;

/** Returns why an amount cannot be withdrawn, or null when it is allowed. */
export function withdrawalProblem(amount: number, available: number): string | null {
  if (!Number.isFinite(amount) || amount <= 0) return "Enter an amount";
  if (amount < MIN_WITHDRAWAL) return `Minimum withdrawal is ${formatINR(MIN_WITHDRAWAL)}`;
  if (amount > available) return `You can withdraw up to ${formatINR(available)}`;
  return null;
}

function WithdrawDialog({ available }: { available: number }) {
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const payout = useQuery(q.payoutMethod());
  const method = payout.data ? `${payout.data.accountHolder} · ${payout.data.upiId}` : "Save a UPI ID first";
  const withdraw = useAction(services.wallet.requestWithdrawal, { invalidate: ["wallet"], success: "Withdrawal request recorded", onDone: () => { setOpen(false); setAmount(""); } });
  const value = Number(amount);
  const problem = amount === "" ? null : withdrawalProblem(value, available);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button><ArrowUpRight />Withdraw</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Request a withdrawal</DialogTitle><DialogDescription>Available balance: {formatINR(available)}{env.useMocks ? " (illustrative)" : ""}. Minimum {formatINR(MIN_WITHDRAWAL)}.</DialogDescription></DialogHeader>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="wd-amount">Amount (₹)</Label>
            <Input id="wd-amount" inputMode="numeric" value={amount} aria-invalid={problem ? true : undefined} onChange={(e) => setAmount(e.target.value.replace(/[^0-9]/g, ""))} />
            {problem && <p role="alert" className="text-xs text-destructive">{problem}</p>}
          </div>
          <p className="text-sm text-muted-foreground">Pay to: {method}</p>
          {env.useMocks ? (
            <IllustrativeNote>No money moves in this preview. The request is only added to the payout list on this screen.</IllustrativeNote>
          ) : (
            <p className="text-xs text-muted-foreground">Withdrawal requests are reviewed before payout. Gig earnings are separate from app access. NearKaam is free to use.</p>
          )}
        </div>
        <DialogFooter><Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button><Button disabled={amount === "" || problem !== null || withdraw.isPending || !payout.data} onClick={() => withdraw.mutate({ amount: value, method })}>Request withdrawal</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

const payoutSchema = z.object({
  accountHolder: z.string().trim().min(2, "Enter the account holder's name").max(80),
  upiId: z.string().trim().toLowerCase().regex(/^[\w.\-]{2,256}@[a-z]{2,64}$/, "Enter a valid UPI ID, for example name@upi"),
});

function PayoutMethodForm() {
  const method = useQuery(q.payoutMethod());
  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(payoutSchema),
    defaultValues: { accountHolder: "", upiId: "" },
  });
  const save = useAction(services.wallet.savePayoutMethod, { invalidate: ["wallet"], success: "UPI details saved" });
  useEffect(() => {
    if (method.data) reset({ accountHolder: method.data.accountHolder, upiId: method.data.upiId });
  }, [method.data, reset]);
  return (
    <form className="space-y-4" noValidate onSubmit={handleSubmit((values) => save.mutate(values))}>
      <TextField label="Account holder name" autoComplete="name" error={errors.accountHolder?.message} {...register("accountHolder")} />
      <TextField label="UPI ID" hint="For example name@upi" error={errors.upiId?.message} {...register("upiId")} />
      <Button type="submit" variant="outline" disabled={save.isPending}><Landmark />Save UPI details</Button>
    </form>
  );
}

export function WalletPage() {
  const wallet = useQuery(q.wallet());
  const transactions = useQuery(q.transactions());
  const payouts = useQuery(q.payouts());
  const earnings = useQuery(q.earnings());
  const [type, setType] = useState(ALL);
  const [page, setPage] = useState(1);
  return (
    <div className="space-y-6">
      <PageHeader title="My Wallet" description="Earnings from gigs and microtasks, and your withdrawals." actions={<WithdrawDialog available={wallet.data?.available ?? 0} />} />
      {env.useMocks && <IllustrativeNote>All balances, transactions and payouts here are illustrative mock figures — not real balances.</IllustrativeNote>}
      <Async query={wallet} loading={<LoadingRows count={2} />}>
        {(w) => (
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,2fr)]">
            <section className="relative overflow-hidden rounded-3xl bg-navy p-6 text-navy-foreground">
              <div className="absolute inset-0 bg-hero opacity-60" aria-hidden="true" />
              <div className="relative"><p className="flex items-center gap-2 text-sm text-navy-foreground/70"><Wallet className="size-4" />Available Balance{env.useMocks ? " (sample)" : ""}</p><p className="mt-2 font-display text-4xl font-extrabold">{formatINR(w.available)}</p><p className="mt-6 text-xs text-navy-foreground/60">Pending earnings move here after the publisher approves your work.</p></div>
            </section>
            <StatGrid className="lg:grid-cols-3">
              <StatCard label="Pending Balance" value={formatINR(w.pending)} icon={Hourglass} tone="warning" />
              <StatCard label="Total Earnings" value={formatINR(w.totalEarned)} icon={BadgeIndianRupee} tone="success" />
              <StatCard label="Withdrawn Amount" value={formatINR(w.withdrawn)} icon={ArrowUpRight} tone="teal" />
            </StatGrid>
          </div>
        )}
      </Async>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-6">
          <Panel title="Earnings" description={env.useMocks ? "Monthly earnings (₹, sample)" : "Monthly earnings (₹)"}><Async query={earnings} loading={<LoadingRows count={4} />}>{(data) => <TrendChart data={data} label="Earnings (₹)" />}</Async></Panel>
          <Panel title="Transaction History" action={<FilterSelect label="Type" className="w-36 [&_label]:sr-only" value={type} options={["credit", "debit"]} onChange={(v) => { setType(v); setPage(1); }} />}>
            <Async query={transactions} loading={<LoadingRows />}>
              {(all) => {
                const paged = paginate(all.filter((t) => type === ALL || t.type === type), page, 6);
                return paged.items.length === 0 ? <EmptyState title="No transactions" /> : (
                  <>
                    <ul className="space-y-2">
                      {paged.items.map((t) => (
                        <li key={t.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-xl border border-border p-3">
                          <span className={`grid size-9 place-items-center rounded-full ${t.type === "credit" ? "bg-success/12 text-success" : "bg-muted text-muted-foreground"}`}>{t.type === "credit" ? <ArrowDownLeft className="size-4" /> : <ArrowUpRight className="size-4" />}</span>
                          <span className="min-w-0"><span className="block truncate text-sm font-medium text-foreground">{t.title}</span><span className="block truncate text-xs text-muted-foreground">{t.source} · {formatDate(t.date)}</span></span>
                          <span className="text-right"><span className={`block text-sm font-semibold ${t.type === "credit" ? "text-success" : "text-foreground"}`}>{t.type === "credit" ? "+" : "−"}{formatINR(t.amount)}</span><StatusBadge status={t.status} /></span>
                        </li>
                      ))}
                    </ul>
                    <Pager page={paged.current} pageCount={paged.pageCount} onChange={setPage} />
                  </>
                );
              }}
            </Async>
          </Panel>
        </div>
        <div className="space-y-6">
          <Panel title="Payout Requests">
            <Async query={payouts} loading={<LoadingRows count={3} />} isEmpty={(p) => p.length === 0} empty={<EmptyState title="No payout requests" />}>
              {(list) => <ul className="space-y-2">{list.map((p) => <li key={p.id} className="rounded-xl border border-border p-3"><div className="flex items-center justify-between gap-2"><span className="text-sm font-semibold text-foreground">{formatINR(p.amount)}</span><StatusBadge status={p.status} /></div><p className="mt-1 text-xs text-muted-foreground">{p.method} · Requested {formatDate(p.requestedOn)}</p></li>)}</ul>}
            </Async>
          </Panel>
          <Panel title="UPI details" description="Used for withdrawals"><PayoutMethodForm /></Panel>
        </div>
      </div>
    </div>
  );
}
