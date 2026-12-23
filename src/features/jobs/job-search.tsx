import { useQuery } from "@tanstack/react-query";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Fragment, useState } from "react";
import { AdSlot } from "@/components/advertising/ad-slot";
import { JobCard } from "@/components/cards/job-card";
import { FilterSelect } from "@/components/common/filter-select";
import { Pager } from "@/components/common/pager";
import { Async, EmptyState } from "@/components/common/states";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Slider } from "@/components/ui/slider";
import { AD_PLACEMENTS } from "@/constants/ads";
import { CITIES, EDUCATION_LEVELS, JOB_CATEGORIES } from "@/constants/catalog";
import { q } from "@/hooks/queries";
import { paginate } from "@/hooks/use-pagination";
import { useSavedJobs } from "@/hooks/use-saved-jobs";
import type { Job } from "@/types";
import { shouldInsertNativeAd } from "@/utils/ads";
import { ALL, defaultJobFilters, filterJobs, uniqueValues, type JobFilters } from "@/utils/filters";
import { formatLPA } from "@/utils/format";
import { jobSearchToFilters, orUndefined, type JobSearch } from "@/utils/search-schemas";

export interface JobSearchProps {
  search: JobSearch;
  onSearchChange: (patch: JobSearch) => void;
}

const SORTS = ["Best match", "Newest", "Salary: high to low"] as const;
const sortJobs = (jobs: Job[], sort: string): Job[] => {
  const sorted = [...jobs];
  if (sort === "Newest") return sorted.sort((a, b) => b.postedOn.localeCompare(a.postedOn));
  if (sort === "Salary: high to low") return sorted.sort((a, b) => b.salaryMax - a.salaryMax);
  return sorted.sort((a, b) => b.matchScore - a.matchScore);
};

const CLEARED: JobSearch = {
  q: undefined,
  city: undefined,
  type: undefined,
  mode: undefined,
  sector: undefined,
  level: undefined,
  industry: undefined,
  education: undefined,
  salary: undefined,
  distance: undefined,
  exp: undefined,
  page: undefined,
};

function FilterPanel({
  filters,
  jobs,
  update,
}: {
  filters: JobFilters;
  jobs: Job[];
  update: (patch: JobSearch) => void;
}) {
  return (
    <div className="space-y-4">
      <FilterSelect
        label="Location"
        value={filters.city}
        options={CITIES}
        onChange={(v) => update({ city: orUndefined(v) })}
      />
      <div>
        <Label className="mb-2 flex justify-between text-xs text-muted-foreground">
          <span>Distance</span>
          <span>Within {filters.maxDistance} km</span>
        </Label>
        <Slider
          aria-label="Maximum distance"
          min={5}
          max={50}
          step={5}
          value={[filters.maxDistance]}
          onValueChange={([v]) =>
            update({ distance: v === defaultJobFilters.maxDistance ? undefined : v })
          }
        />
      </div>
      <div>
        <Label className="mb-2 flex justify-between text-xs text-muted-foreground">
          <span>Salary</span>
          <span>{filters.minSalary === 0 ? "Any" : `${formatLPA(filters.minSalary)} or more`}</span>
        </Label>
        <Slider
          aria-label="Minimum salary"
          min={0}
          max={1200000}
          step={100000}
          value={[filters.minSalary]}
          onValueChange={([v]) => update({ salary: v ? v : undefined })}
        />
      </div>
      <div>
        <Label className="mb-2 flex justify-between text-xs text-muted-foreground">
          <span>Experience</span>
          <span>Up to {filters.maxExperience} yrs required</span>
        </Label>
        <Slider
          aria-label="Maximum experience required"
          min={0}
          max={15}
          step={1}
          value={[filters.maxExperience]}
          onValueChange={([v]) =>
            update({ exp: v === defaultJobFilters.maxExperience ? undefined : v })
          }
        />
      </div>
      <FilterSelect
        label="Qualification"
        value={filters.education}
        options={EDUCATION_LEVELS}
        onChange={(v) => update({ education: orUndefined(v) })}
      />
      <FilterSelect
        label="Industry"
        value={filters.industry}
        options={uniqueValues(jobs, (j) => j.industry)}
        onChange={(v) => update({ industry: orUndefined(v) })}
      />
      <FilterSelect
        label="Job Type"
        value={filters.type}
        options={uniqueValues(jobs, (j) => j.type)}
        onChange={(v) => update({ type: orUndefined(v) })}
      />
      <FilterSelect
        label="Work Mode"
        value={filters.mode}
        options={uniqueValues(jobs, (j) => j.mode)}
        onChange={(v) => update({ mode: orUndefined(v) })}
      />
      <FilterSelect
        label="Sector"
        value={filters.sector}
        options={["Government", "Private"]}
        onChange={(v) => update({ sector: orUndefined(v) })}
      />
      <FilterSelect
        label="Level"
        value={filters.level}
        options={["Fresher", "Experienced"]}
        onChange={(v) => update({ level: orUndefined(v) })}
      />
      <Button variant="outline" className="w-full" onClick={() => update(CLEARED)}>
        <X />
        Clear all filters
      </Button>
    </div>
  );
}

/** Job search: URL-driven filters, category shortcuts, sorting and pagination. */
export function JobSearch({ search, onSearchChange }: JobSearchProps) {
  const jobsQuery = useQuery(q.jobs());
  const saved = useSavedJobs();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const filters = jobSearchToFilters(search);
  const sort = search.sort ?? SORTS[0];
  const update = (patch: JobSearch) => onSearchChange({ ...patch, page: undefined });

  const categoryActive = (filter: Partial<Record<"sector" | "level" | "mode" | "type", string>>) =>
    (Object.entries(filter) as [keyof typeof filter, string][]).every(
      ([key, value]) => filters[key] === value,
    );

  return (
    <div>
      <div className="surface grid gap-3 p-3 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            aria-label="Search jobs"
            placeholder="Job title, skill or company"
            className="border-0 bg-transparent pl-9 shadow-none"
            value={filters.query}
            onChange={(e) => update({ q: e.target.value === "" ? undefined : e.target.value })}
          />
        </div>
        <FilterSelect
          label="Sort by"
          includeAll={false}
          className="sm:w-48 [&_label]:sr-only"
          value={sort}
          options={SORTS}
          onChange={(v) => onSearchChange({ sort: v === SORTS[0] ? undefined : v })}
        />
        <Button variant="outline" className="lg:hidden" onClick={() => setFiltersOpen(true)}>
          <SlidersHorizontal />
          Filters
        </Button>
      </div>

      <div
        className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0"
        role="group"
        aria-label="Job categories"
      >
        {JOB_CATEGORIES.map((category) => {
          const active = categoryActive(category.filter);
          const cleared = Object.fromEntries(
            Object.keys(category.filter).map((key) => [key, undefined]),
          ) as JobSearch;
          return (
            <Button
              key={category.label}
              size="sm"
              variant={active ? "default" : "outline"}
              aria-pressed={active}
              className="shrink-0 rounded-full"
              onClick={() => update(active ? cleared : category.filter)}
            >
              {category.label}
            </Button>
          );
        })}
      </div>

      <Async query={jobsQuery}>
        {(jobs) => {
          const results = sortJobs(filterJobs(jobs, filters), sort);
          const featured = results.filter((job) => job.featured).slice(0, 2);
          const page = paginate(results, search.page ?? 1, 8);
          return (
            <div className="mt-6 grid gap-6 lg:grid-cols-[17rem_minmax(0,1fr)]">
              <aside className="surface hidden h-fit p-5 lg:block" aria-label="Filters">
                <FilterPanel filters={filters} jobs={jobs} update={update} />
              </aside>
              <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
                <SheetContent side="bottom" className="max-h-[85vh] overflow-y-auto rounded-t-2xl">
                  <SheetHeader>
                    <SheetTitle>Filters</SheetTitle>
                  </SheetHeader>
                  <div className="px-4 pb-6">
                    <FilterPanel filters={filters} jobs={jobs} update={update} />
                  </div>
                </SheetContent>
              </Sheet>
              <div className="min-w-0">
                <p className="mb-4 text-sm text-muted-foreground" aria-live="polite">
                  {results.length} {results.length === 1 ? "job" : "jobs"} found
                </p>
                {results.length === 0 ? (
                  <>
                    <EmptyState
                      title="No jobs match these filters"
                      description="Try widening the distance, lowering the salary or clearing a filter."
                      action={<Button onClick={() => update(CLEARED)}>Clear all filters</Button>}
                    />
                    <AdSlot
                      placement="banner"
                      slotId={AD_PLACEMENTS.jobsListBanner}
                      className="mt-6"
                    />
                  </>
                ) : (
                  <>
                    {page.current === 1 && featured.length > 0 && (
                      <section className="mb-6" aria-label="Featured jobs">
                        <h2 className="mb-3 text-sm font-semibold text-foreground">
                          Featured jobs
                        </h2>
                        <div className="grid gap-4 md:grid-cols-2">
                          {featured.map((job) => (
                            <JobCard
                              key={job.id}
                              job={job}
                              saved={saved.isSaved(job.id)}
                              onToggleSave={saved.toggle}
                            />
                          ))}
                        </div>
                      </section>
                    )}
                    <h2 className="mb-3 text-sm font-semibold text-foreground">
                      {sort === SORTS[0] ? "Recommended for you" : "All results"}
                    </h2>
                    <div className="grid gap-4 md:grid-cols-2">
                      {page.items.map((job, index) => (
                        <Fragment key={job.id}>
                          <JobCard
                            job={job}
                            saved={saved.isSaved(job.id)}
                            onToggleSave={saved.toggle}
                          />
                          {shouldInsertNativeAd(index, page.items.length) && (
                            <AdSlot
                              placement="native"
                              slotId={AD_PLACEMENTS.jobsListNative}
                              className="md:col-span-2"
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
                      slotId={AD_PLACEMENTS.jobsListBanner}
                      className="mt-6"
                    />
                  </>
                )}
              </div>
            </div>
          );
        }}
      </Async>
    </div>
  );
}

export const hasActiveJobFilters = (search: JobSearch): boolean =>
  Object.entries(search).some(
    ([key, value]) => key !== "page" && key !== "sort" && value !== undefined && value !== ALL,
  );
