import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ALL } from "@/utils/filters";
import { EmptyState } from "./states";
import { FilterSelect } from "./filter-select";

export interface TableColumn<T> {
  key: string;
  label: string;
  /** Value used for search, sorting and filter options. */
  value: (row: T) => string | number;
  render?: (row: T) => ReactNode;
  filterable?: boolean;
  hideOnMobile?: boolean;
}

interface DataTableProps<T extends { id: string }> {
  rows: T[];
  columns: TableColumn<T>[];
  pageSize?: number;
  searchPlaceholder?: string;
  onRowClick?: (row: T) => void;
  /** Rendered above the table when rows are selected. Enables selection checkboxes. */
  bulkActions?: (selected: T[], clear: () => void) => ReactNode;
}

/** Client-side table with search, column filters, sorting, pagination and bulk selection. */
export function DataTable<T extends { id: string }>({ rows, columns, pageSize = 8, searchPlaceholder = "Search", onRowClick, bulkActions }: DataTableProps<T>) {
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [sort, setSort] = useState<{ key: string; dir: "asc" | "desc" } | null>(null);
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const filterColumns = columns.filter((c) => c.filterable);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    let result = rows.filter((row) =>
      (q === "" || columns.some((c) => String(c.value(row)).toLowerCase().includes(q))) &&
      filterColumns.every((c) => { const selected = filters[c.key] ?? ALL; return selected === ALL || String(c.value(row)) === selected; }),
    );
    if (sort) {
      const column = columns.find((c) => c.key === sort.key);
      if (column) {
        result = [...result].sort((a, b) => {
          const av = column.value(a);
          const bv = column.value(b);
          const order = typeof av === "number" && typeof bv === "number" ? av - bv : String(av).localeCompare(String(bv));
          return sort.dir === "asc" ? order : -order;
        });
      }
    }
    return result;
  }, [rows, columns, filterColumns, filters, query, sort]);

  const pageCount = Math.max(1, Math.ceil(visible.length / pageSize));
  const current = Math.min(page, pageCount);
  const pageRows = visible.slice((current - 1) * pageSize, current * pageSize);
  const selected = rows.filter((row) => selectedIds.includes(row.id));
  const allOnPage = pageRows.length > 0 && pageRows.every((row) => selectedIds.includes(row.id));

  const toggleSort = (key: string) => setSort((s) => (s?.key !== key ? { key, dir: "asc" } : s.dir === "asc" ? { key, dir: "desc" } : null));
  const toggleRow = (id: string) => setSelectedIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));
  const togglePage = () => setSelectedIds((ids) => (allOnPage ? ids.filter((id) => !pageRows.some((r) => r.id === id)) : Array.from(new Set([...ids, ...pageRows.map((r) => r.id)]))));

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input aria-label={searchPlaceholder} placeholder={searchPlaceholder} value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} className="bg-card pl-9" />
        </div>
        {filterColumns.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:flex">
            {filterColumns.map((c) => (
              <FilterSelect key={c.key} label={c.label} className="sm:w-44" value={filters[c.key] ?? ALL}
                options={Array.from(new Set(rows.map((r) => String(c.value(r))))).sort()}
                onChange={(value) => { setFilters((f) => ({ ...f, [c.key]: value })); setPage(1); }} />
            ))}
          </div>
        )}
      </div>

      {bulkActions && selected.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-accent px-4 py-2.5 text-sm text-accent-foreground">
          <span className="font-medium">{selected.length} selected</span>
          <div className="flex flex-wrap gap-2">{bulkActions(selected, () => setSelectedIds([]))}</div>
        </div>
      )}

      {visible.length === 0 ? (
        <EmptyState title="No matching records" description="Try a different search or clear the filters." />
      ) : (
        <div className="surface overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                {bulkActions && <TableHead className="w-10"><Checkbox aria-label="Select all on this page" checked={allOnPage} onCheckedChange={togglePage} /></TableHead>}
                {columns.map((c) => (
                  <TableHead key={c.key} className={c.hideOnMobile ? "hidden md:table-cell" : undefined}>
                    <button type="button" onClick={() => toggleSort(c.key)} className="inline-flex items-center gap-1 font-medium hover:text-foreground">
                      {c.label}
                      {sort?.key === c.key ? (sort.dir === "asc" ? <ArrowUp className="size-3.5" /> : <ArrowDown className="size-3.5" />) : <ArrowUpDown className="size-3.5 opacity-40" />}
                    </button>
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {pageRows.map((row) => (
                <TableRow key={row.id} className={onRowClick ? "cursor-pointer" : undefined} onClick={onRowClick ? () => onRowClick(row) : undefined}>
                  {bulkActions && (
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <Checkbox aria-label="Select row" checked={selectedIds.includes(row.id)} onCheckedChange={() => toggleRow(row.id)} />
                    </TableCell>
                  )}
                  {columns.map((c) => (
                    <TableCell key={c.key} className={c.hideOnMobile ? "hidden md:table-cell" : undefined}>{c.render ? c.render(row) : c.value(row)}</TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground">
        <span>{visible.length} {visible.length === 1 ? "record" : "records"}</span>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon-sm" aria-label="Previous page" disabled={current <= 1} onClick={() => setPage(current - 1)}><ChevronLeft /></Button>
          <span>Page {current} of {pageCount}</span>
          <Button variant="outline" size="icon-sm" aria-label="Next page" disabled={current >= pageCount} onClick={() => setPage(current + 1)}><ChevronRight /></Button>
        </div>
      </div>
    </div>
  );
}
