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
import type { AdminColumn, AdminRow } from "@/types";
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

/** Next status for each bulk/detail action, applied locally in the preview. */
const ACTIONS: { label: string; status: string; destructive?: boolean }[] = [
  { label: "Approve", status: "Active" },
  { label: "Put under review", status: "Under review" },
  { label: "Suspend", status: "Suspended", destructive: true },
];

/** Generic management screen used by every admin list: search, filters, sorting, pagination, bulk actions and a detail drawer. */
export function AdminSectionPage({ section }: { section: string }) {
  const dataset = useQuery(q.adminDataset(section));
  const [overrides, setOverrides] = useState<Record<string, string>>({});
  const [openId, setOpenId] = useState<string | null>(null);
  const [log, setLog] = useState<Record<string, string[]>>({});

  const apply = (ids: string[], status: string) => {
    setOverrides((o) => ({ ...o, ...Object.fromEntries(ids.map((id) => [id, status])) }));
    setLog((l) => ({ ...l, ...Object.fromEntries(ids.map((id) => [id, [`Status changed to ${status}`, ...(l[id] ?? [])]])) }));
  };

  return (
    <Async query={dataset} loading={<LoadingRows count={8} />} isEmpty={(d) => d === null} empty={<EmptyState title="Section not found" />}>
      {(data) => {
        if (!data) return null;
        const statusKey = data.columns.find((c) => c.kind === "status" && c.key === "status")?.key;
        const rows: AdminRow[] = statusKey ? data.rows.map((r) => (overrides[r.id] ? { ...r, [statusKey]: overrides[r.id] as string } : r)) : data.rows;
        const first = data.columns[0];
        const columns: TableColumn<AdminRow>[] = data.columns.map((c, i) => ({
          key: c.key, label: c.label, value: (row) => row[c.key] ?? "", render: (row) => renderCell(c, row),
          filterable: data.filterKeys.includes(c.key), hideOnMobile: i > 0 && c.kind !== "status",
        }));
        const open = rows.find((r) => r.id === openId) ?? null;
        return (
          <div className="space-y-5">
            <PageHeader title={data.title} description={data.description} />
            <DataTable rows={rows} columns={columns} pageSize={10} searchPlaceholder={`Search ${data.title.toLowerCase()}`} onRowClick={(r) => setOpenId(r.id)}
              {...(statusKey ? { bulkActions: (selected: AdminRow[], clear: () => void) => ACTIONS.map((a) => (
                <ConfirmDialog key={a.label} trigger={<Button size="sm" variant={a.destructive ? "destructive" : "secondary"}>{a.label}</Button>} title={`${a.label} ${selected.length} ${selected.length === 1 ? "record" : "records"}?`} description={env.useMocks ? "This changes their status in the preview only. The real action will be performed by the backend." : "This screen cannot change live records yet."} confirmLabel={a.label} onConfirm={() => { apply(selected.map((s) => s.id), a.status); clear(); }} />
              )) } : {})} />
            <Sheet open={open !== null} onOpenChange={(o) => { if (!o) setOpenId(null); }}>
              <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
                {open && (<>
                  <SheetHeader><SheetTitle>{first ? String(open[first.key] ?? "") : open.id}</SheetTitle><SheetDescription>{data.title} · Record {open.id}</SheetDescription></SheetHeader>
                  <div className="space-y-5 px-4 pb-8">
                    <DetailList items={data.columns.map((c) => [c.label, renderCell(c, open)])} />
                    {statusKey && (
                      <div className="flex flex-wrap gap-2 border-t border-border pt-4">
                        {ACTIONS.map((a) => <ConfirmDialog key={a.label} trigger={<Button size="sm" variant={a.destructive ? "destructive" : "outline"}>{a.label}</Button>} title={`${a.label} this record?`} description={env.useMocks ? "This changes the status in the preview only." : "This screen cannot change live records yet."} confirmLabel={a.label} onConfirm={() => apply([open.id], a.status)} />)}
                      </div>
                    )}
                    <section>
                      <h3 className="mb-3 text-sm font-semibold text-foreground">Activity history</h3>
                      <Timeline entries={[
                        ...(log[open.id] ?? []).map((entry, i) => ({ id: `log-${i}`, title: entry, detail: env.useMocks ? "By you, in this preview" : "By you", date: "2026-12-22", tone: "brand" as const })),
                        ...(env.useMocks ? [{ id: "created", title: "Record created", detail: "Sample history entry", date: "2026-11-30", tone: "neutral" as const }] : []),
                      ]} />
                    </section>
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
