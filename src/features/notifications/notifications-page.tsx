import { useQuery } from "@tanstack/react-query";
import { BellOff, CheckCheck } from "lucide-react";
import { useState } from "react";
import { Pill } from "@/components/common/badges";
import { FilterSelect } from "@/components/common/filter-select";
import { PageHeader, Panel } from "@/components/common/page";
import { Async, EmptyState, LoadingRows } from "@/components/common/states";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { NOTIFICATION_CATEGORIES } from "@/constants/catalog";
import { q } from "@/hooks/queries";
import { useAction } from "@/hooks/use-action";
import { cn } from "@/lib/utils";
import { services } from "@/services";
import { ALL } from "@/utils/filters";
import { formatRelative } from "@/utils/format";

export function NotificationsPage() {
  const notifications = useQuery(q.notifications());
  const [category, setCategory] = useState(ALL);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [muted, setMuted] = useState<string[]>([]);
  const markRead = useAction(services.notifications.markRead, { invalidate: ["notifications"] });
  const markAll = useAction(() => services.notifications.markAllRead(), { invalidate: ["notifications"] });
  const unread = (notifications.data ?? []).filter((n) => !n.read).length;
  return (
    <div className="space-y-5">
      <PageHeader title="Notifications" description={`${unread} unread`} actions={<Button variant="outline" disabled={unread === 0 || markAll.isPending} onClick={() => markAll.mutate(undefined)}><CheckCheck />Mark all as read</Button>} />
      <Tabs defaultValue="inbox">
        <TabsList><TabsTrigger value="inbox">Inbox</TabsTrigger><TabsTrigger value="settings">Notification settings</TabsTrigger></TabsList>
        <TabsContent value="inbox" className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <FilterSelect label="Category" className="sm:w-64" value={category} options={NOTIFICATION_CATEGORIES} onChange={setCategory} />
            <div className="flex items-center gap-2 pb-2"><Switch id="unread-only" checked={unreadOnly} onCheckedChange={setUnreadOnly} /><Label htmlFor="unread-only">Unread only</Label></div>
          </div>
          <Async query={notifications} loading={<LoadingRows />}>
            {(all) => {
              const visible = all.filter((n) => (category === ALL || n.category === category) && (!unreadOnly || !n.read));
              return visible.length === 0 ? <EmptyState icon={BellOff} title="You're all caught up" description="No notifications match these filters." /> : (
                <ul className="space-y-2">
                  {visible.map((n) => (
                    <li key={n.id} className={cn("surface grid gap-3 p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center", !n.read && "border-primary/40 bg-accent/40")}>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">{!n.read && <span className="size-2 rounded-full bg-primary" aria-label="Unread" />}<p className="text-sm font-semibold text-foreground">{n.title}</p><Pill>{n.category}</Pill></div>
                        <p className="mt-1 text-sm text-muted-foreground">{n.body}</p><p className="mt-1 text-xs text-muted-foreground">{formatRelative(n.date)}</p>
                      </div>
                      {!n.read && <Button variant="ghost" size="sm" disabled={markRead.isPending} onClick={() => markRead.mutate(n.id)}>Mark as read</Button>}
                    </li>
                  ))}
                </ul>
              );
            }}
          </Async>
        </TabsContent>
        <TabsContent value="settings">
          <Panel title="Choose what you hear about" description="Turn categories on or off. Preferences are kept only in this preview.">
            <ul className="grid gap-3 sm:grid-cols-2">
              {NOTIFICATION_CATEGORIES.map((c) => <li key={c} className="flex items-center justify-between gap-3 rounded-xl border border-border p-3"><Label htmlFor={`mute-${c}`} className="font-normal">{c}</Label><Switch id={`mute-${c}`} checked={!muted.includes(c)} onCheckedChange={(on) => setMuted((m) => (on ? m.filter((x) => x !== c) : [...m, c]))} /></li>)}
            </ul>
          </Panel>
        </TabsContent>
      </Tabs>
    </div>
  );
}
