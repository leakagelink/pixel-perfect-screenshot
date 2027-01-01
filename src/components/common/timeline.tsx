import type { TimelineEntry, Tone } from "@/types";
import { cn } from "@/lib/utils";
import { formatRelative } from "@/utils/format";

const DOT: Record<Tone, string> = { neutral: "bg-muted-foreground", info: "bg-primary", success: "bg-success", warning: "bg-warning", danger: "bg-destructive", brand: "bg-teal" };

export function Timeline({ entries }: { entries: TimelineEntry[] }) {
  return (
    <ol className="space-y-4">
      {entries.map((entry) => (
        <li key={entry.id} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3">
          <span className={cn("mt-1.5 size-2.5 rounded-full", DOT[entry.tone])} />
          <div className="min-w-0">
            <p className="text-sm font-medium text-foreground">{entry.title}</p>
            <p className="whitespace-pre-line break-words text-sm text-muted-foreground">{entry.detail}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">{formatRelative(entry.date)}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
