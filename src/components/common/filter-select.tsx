import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ALL } from "@/utils/filters";

/** Labelled dropdown with an "All" option, used by every filter bar. */
export function FilterSelect({ label, value, options, onChange, includeAll = true, className }: {
  label: string;
  value: string;
  options: readonly string[];
  onChange: (value: string) => void;
  includeAll?: boolean;
  className?: string;
}) {
  const id = `filter-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  return (
    <div className={className}>
      <Label htmlFor={id} className="mb-1.5 block text-xs text-muted-foreground">{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger id={id} className="w-full bg-card"><SelectValue placeholder="Select" /></SelectTrigger>
        <SelectContent>
          {includeAll && <SelectItem value={ALL}>All</SelectItem>}
          {Array.from(new Set(options.filter((option) => option !== ""))).map((option) => <SelectItem key={option} value={option}>{option}</SelectItem>)}
        </SelectContent>
      </Select>
    </div>
  );
}
