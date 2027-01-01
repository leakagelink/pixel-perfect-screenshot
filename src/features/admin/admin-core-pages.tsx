import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { TrendChart } from "@/components/charts/charts";
import { IllustrativeNote, StatusBadge } from "@/components/common/badges";
import { DataTable, type TableColumn } from "@/components/common/data-table";
import { DetailList, PageHeader, Panel, StatCard } from "@/components/common/page";
import { Async, EmptyState, LoadingRows } from "@/components/common/states";
import { Timeline } from "@/components/common/timeline";
import { ConfirmDialog } from "@/components/modals/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { env } from "@/config/env";
import { q } from "@/hooks/queries";
import { useAction } from "@/hooks/use-action";
import { services } from "@/services";
import type { AdminAction, AdminColumn, AdminRow } from "@/types";
import type { AppPath } from "@/types/routes";
import { formatDate, formatINR, formatNumber } from "@/utils/format";

const QUEUES: { label: string; to: AppPath; count: number }[] = [
  { label: "Employers awaiting verification", to: "/admin/employers", count: 6 },
  { label: "Payouts to process", to: "/admin/payouts", count: 11 },
  { label: "Reports to review", to: "/admin/reports", count: 5 },
  { label: "Open support requests", to: "/admin/support", count: 8 },
];

export function AdminOverviewPage() {
  const metrics = useQuery(q.adminMetrics());
  const growth = useQuery(q.adminGrowth());
  return (
    <div className="space-y-6">
      <PageHeader title="Admin Overview" description="Platform health across users, hiring, gigs and revenue." />
      {env.useMocks && <IllustrativeNote>All figures are illustrative samples for the design preview, not live platform statistics.</IllustrativeNote>}
      <Async query={metrics} loading={<LoadingRows />}>
        {(list) => (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
            {list.map((m) => <StatCard key={m.label} label={m.label} value={m.format === "inr" ? formatINR(m.value) : formatNumber(m.value)} hint={env.useMocks ? `${m.change} vs last month (sample)` : undefined} />)}
          </div>
        )}
      </Async>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Panel title="User growth" description={env.useMocks ? "Total users and paid members by month (sample)" : "Total users and paid members by month"}><Async query={growth} loading={<LoadingRows count={4} />}>{(data) => <TrendChart data={data} label="Users" secondaryLabel="Paid members" />}</Async></Panel>
        <Panel title="Needs attention">
          <ul className="space-y-2">{QUEUES.map((queue) => <li key={queue.to}><Link to={queue.to} className="flex items-center justify-between gap-3 rounded-xl border border-border p-3 text-sm hover:border-primary"><span className="text-foreground">{queue.label}</span>{env.useMocks && <span className="rounded-full bg-warning/15 px-2.5 py-0.5 text-xs font-semibold text-warning">{queue.count}</span>}</Link></li>)}</ul>
        </Panel>
      </div>
    </div>
  );
}

const renderCell = (column: AdminColumn, row: AdminRow) => {
  const value = row[column.key] ?? "";
  if (column.kind === "status") return <StatusBadge status={String(value)} />;
  if (column.kind === "inr") return formatINR(Number(value));
  if (column.kind === "date") return formatDate(String(value));
  return value;
};

/** Generic management screen used by every admin list: search, filters, sorting, pagination and a detail drawer. */
export function AdminSectionPage({ section }: { section: string }) {
  const dataset = useQuery(q.adminDataset(section));
  const [openId, setOpenId] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const act = useAction(services.admin.act, { invalidate: ["admin"], success: "Action completed", onDone: () => { setOpenId(null); setNote(""); } });

  return (
    <Async query={dataset} loading={<LoadingRows count={8} />} isEmpty={(d) => d === null} empty={<EmptyState title="Section not found" />}>
      {(data) => {
        if (!data) return null;
        const first = data.columns[0];
        const columns: TableColumn<AdminRow>[] = data.columns.filter((c) => !c.detailOnly).map((c, i) => ({
          key: c.key, label: c.label, value: (row) => row[c.key] ?? "", render: (row) => renderCell(c, row),
          filterable: data.filterKeys.includes(c.key), hideOnMobile: i > 0 && c.kind !== "status",
        }));
        const open = data.rows.find((r) => r.id === openId) ?? null;
        const actionsFor = (row: AdminRow): AdminAction[] => (data.actions ?? []).filter((item) => item.when.length === 0 || item.when.includes(String(row["status"] ?? "")));
        return (
          <div className="space-y-5">
            <PageHeader title={data.title} description={data.description} />
            <DataTable rows={data.rows} columns={columns} pageSize={10} searchPlaceholder={`Search ${data.title.toLowerCase()}`} onRowClick={(r) => setOpenId(r.id)} />
            <Sheet open={open !== null} onOpenChange={(o) => { if (!o) { setOpenId(null); setNote(""); } }}>
              <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
                {open && (<>
                  <SheetHeader><SheetTitle>{first ? String(open[first.key] ?? "") : open.id}</SheetTitle><SheetDescription>{data.title} · Record {open.id}</SheetDescription></SheetHeader>
                  <div className="space-y-5 px-4 pb-8">
                    <DetailList items={data.columns.map((c) => [c.label, renderCell(c, open)])} />
                    {actionsFor(open).some((item) => item.needsNote) && (
                      <textarea aria-label="Note" className="min-h-20 w-full rounded-xl border border-border bg-card p-3 text-sm" placeholder="Note for reject, reply or dismiss" value={note} onChange={(e) => setNote(e.target.value)} />
                    )}
                    <div className="flex flex-wrap gap-2 border-t border-border pt-4">
                      {actionsFor(open).map((item) => (
                        <ConfirmDialog key={item.id} trigger={<Button size="sm" variant={item.destructive ? "destructive" : "outline"} disabled={act.isPending}>{item.label}</Button>} title={`${item.label} this record?`} description="This updates the live record." confirmLabel={item.label} onConfirm={() => act.mutate({ section, id: open.id, action: item.id, note })} />
                      ))}
                    </div>
                  </div>
                </>)}
              </SheetContent>
            </Sheet>
          </div>
        );
      }}
    </Async>
  );
}
