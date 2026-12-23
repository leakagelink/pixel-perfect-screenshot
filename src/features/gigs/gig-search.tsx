import { useQuery } from "@tanstack/react-query";
import { Search, X } from "lucide-react";
import { Fragment } from "react";
import { AdSlot } from "@/components/advertising/ad-slot";
import { GigCard } from "@/components/cards/gig-card";
import { FilterSelect } from "@/components/common/filter-select";
import { Pager } from "@/components/common/pager";
import { Async, EmptyState } from "@/components/common/states";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { AD_PLACEMENTS } from "@/constants/ads";
import { CITIES, GIG_CATEGORIES, GIG_GROUPS } from "@/constants/catalog";
import { q } from "@/hooks/queries";
import { paginate } from "@/hooks/use-pagination";
import type { GigGroup } from "@/types";
import { shouldInsertNativeAd } from "@/utils/ads";
import { ALL, filterGigs } from "@/utils/filters";
import { gigSearchToFilters, orUndefined, type GigSearch } from "@/utils/search-schemas";

export interface GigSearchProps {
  search: GigSearch;
  onSearchChange: (patch: GigSearch) => void;
}

const CLEARED: GigSearch = {
  q: undefined,
  group: undefined,
  category: undefined,
  city: undefined,
  difficulty: undefined,
  remote: undefined,
  page: undefined,
};

/** Gig and microtask discovery: category navigation, filters, popular picks and pagination. */
export function GigSearch({ search, onSearchChange }: GigSearchProps) {
  const gigsQuery = useQuery(q.gigs());
  const filters = gigSearchToFilters(search);
  const update = (patch: GigSearch) => onSearchChange({ ...patch, page: undefined });
  const categories = filters.group === ALL ? [] : (GIG_CATEGORIES[filters.group as GigGroup] ?? []);

  return (
    <div>
      <div
        className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0"
        role="group"
        aria-label="Gig groups"
      >
        <Button
          size="sm"
          className="shrink-0 rounded-full"
          variant={filters.group === ALL ? "default" : "outline"}
          aria-pressed={filters.group === ALL}
          onClick={() => update({ group: undefined, category: undefined })}
        >
          All
        </Button>
        {GIG_GROUPS.map((group) => (
          <Button
            key={group}
            size="sm"
            className="shrink-0 rounded-full"
            variant={filters.group === group ? "default" : "outline"}
            aria-pressed={filters.group === group}
            onClick={() => update({ group, category: undefined })}
          >
            {group}
          </Button>
        ))}
      </div>

      <div className="surface mt-4 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))_auto] lg:items-end">
        <div>
          <Label htmlFor="gig-q" className="mb-1.5 block text-xs text-muted-foreground">
            Search
          </Label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="gig-q"
              placeholder="Task, category or publisher"
              className="bg-card pl-9"
              value={filters.query}
              onChange={(e) => update({ q: e.target.value === "" ? undefined : e.target.value })}
            />
          </div>
        </div>
        {categories.length > 0 ? (
          <FilterSelect
            label="Category"
            value={filters.category}
            options={categories}
            onChange={(v) => update({ category: orUndefined(v) })}
          />
        ) : (
          <FilterSelect
            label="Location"
            value={filters.city}
            options={CITIES}
            onChange={(v) => update({ city: orUndefined(v) })}
          />
        )}
        {categories.length > 0 && (
          <FilterSelect
            label="Location"
            value={filters.city}
            options={CITIES}
            onChange={(v) => update({ city: orUndefined(v) })}
          />
        )}
        <FilterSelect
          label="Difficulty"
          value={filters.difficulty}
          options={["Easy", "Medium", "Advanced"]}
          onChange={(v) => update({ difficulty: orUndefined(v) })}
        />
        <div className="flex items-center gap-2 pb-2">
          <Switch
            id="gig-remote"
            checked={filters.remoteOnly}
            onCheckedChange={(checked) => update({ remote: checked ? true : undefined })}
          />
          <Label htmlFor="gig-remote" className="text-sm">
            Online only
          </Label>
        </div>
      </div>

      <Async query={gigsQuery}>
        {(gigs) => {
          const results = filterGigs(gigs, filters);
          const page = paginate(results, search.page ?? 1, 9);
          const popular = results.filter((gig) => gig.popular).slice(0, 3);
          return (
            <div className="mt-6">
              <p className="mb-4 text-sm text-muted-foreground" aria-live="polite">
                {results.length} {results.length === 1 ? "gig" : "gigs"} found
              </p>
              {results.length === 0 ? (
                <>
                  <EmptyState
                    title="No gigs match these filters"
                    description="Try another category or location."
                    action={
                      <Button onClick={() => update(CLEARED)}>
                        <X />
                        Clear filters
                      </Button>
                    }
                  />
                  <AdSlot
                    placement="banner"
                    slotId={AD_PLACEMENTS.gigsListBanner}
                    className="mt-6"
                  />
                </>
              ) : (
                <>
                  {page.current === 1 && popular.length > 0 && (
                    <section className="mb-8" aria-label="Popular gigs">
                      <h2 className="mb-3 text-sm font-semibold text-foreground">Popular gigs</h2>
                      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                        {popular.map((gig) => (
                          <GigCard key={gig.id} gig={gig} />
                        ))}
                      </div>
                    </section>
                  )}
                  <h2 className="mb-3 text-sm font-semibold text-foreground">
                    All gigs and microtasks
                  </h2>
                  <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {page.items.map((gig, index) => (
                      <Fragment key={gig.id}>
                        <GigCard gig={gig} />
                        {shouldInsertNativeAd(index, page.items.length) && (
                          <AdSlot
                            placement="native"
                            slotId={AD_PLACEMENTS.gigsListNative}
                            className="md:col-span-2 xl:col-span-3"
                          />
                        )}
                      </Fragment>
                    ))}
                  </div>
                  <Pager
                    page={page.current}
                    pageCount={page.pageCount}
                    onChange={(p) => onSearchChange({ page: p })}
                  />
                  <AdSlot
                    placement="banner"
                    slotId={AD_PLACEMENTS.gigsListBanner}
                    className="mt-6"
                  />
                </>
              )}
            </div>
          );
        }}
      </Async>
    </div>
  );
}
