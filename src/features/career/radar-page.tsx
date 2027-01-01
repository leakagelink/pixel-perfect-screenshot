import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Briefcase, Building2, MapPin, Zap } from "lucide-react";
import { useState } from "react";
import { IllustrativeNote, Pill } from "@/components/common/badges";
import { FilterSelect } from "@/components/common/filter-select";
import { PageHeader, Panel } from "@/components/common/page";
import { Async, EmptyState, LoadingRows } from "@/components/common/states";
import { Button } from "@/components/ui/button";
import { CITIES } from "@/constants/catalog";
import { env } from "@/config/env";
import { q } from "@/hooks/queries";
import { cn } from "@/lib/utils";
import { formatINR, formatSalaryRange } from "@/utils/format";

export interface RadarMarker {
  id: string;
  label: string;
  kind: "job" | "gig" | "employer";
  distanceKm: number;
  /** Compass bearing in degrees, used only by the placeholder map. */
  bearing: number;
}

const MARKER_STYLE = { job: "bg-primary text-primary-foreground", gig: "bg-teal text-navy", employer: "bg-navy text-navy-foreground" } as const;
const MARKER_ICON = { job: Briefcase, gig: Zap, employer: Building2 } as const;

/**
 * Placeholder map. Swap this component for a real map provider (Google Maps, Mapbox, MapmyIndia…):
 * it only needs the same props.
 */
export function MapPlaceholder({ markers, radiusKm, activeId, onSelect }: { markers: RadarMarker[]; radiusKm: number; activeId: string | null; onSelect: (id: string) => void }) {
  return (
    <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-border bg-muted/50 sm:aspect-[4/3]" role="group" aria-label="Map placeholder showing nearby opportunities">
      <div className="absolute inset-0 opacity-60" style={{ backgroundImage: "linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)", backgroundSize: "40px 40px" }} aria-hidden="true" />
      {[0.33, 0.66, 1].map((ring) => <div key={ring} className="absolute left-1/2 top-1/2 aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full border border-primary/25" style={{ width: `${ring * 88}%` }} aria-hidden="true" />)}
      <span className="absolute left-1/2 top-1/2 grid size-5 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-primary ring-4 ring-primary/25" aria-label="Your location"><span className="size-2 rounded-full bg-primary-foreground" /></span>
      {markers.map((marker) => {
        const Icon = MARKER_ICON[marker.kind];
        const reach = (marker.distanceKm / radiusKm) * 44;
        const angle = (marker.bearing * Math.PI) / 180;
        return (
          <button key={marker.id} type="button" onClick={() => onSelect(marker.id)} aria-label={`${marker.label}, ${marker.distanceKm} km away`} aria-pressed={activeId === marker.id}
            className={cn("absolute grid size-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full shadow-soft transition-transform hover:scale-110", MARKER_STYLE[marker.kind], activeId === marker.id && "scale-125 ring-4 ring-primary/30")}
            style={{ left: `${50 + reach * Math.cos(angle)}%`, top: `${50 + reach * Math.sin(angle)}%` }}>
            <Icon className="size-4" />
          </button>
        );
      })}
      <p className="absolute bottom-3 left-3 rounded-lg bg-card/90 px-2.5 py-1 text-xs text-muted-foreground">City overview · outer ring = {radiusKm} km</p>
    </div>
  );
}

export function RadarPage() {
  const jobs = useQuery(q.jobs());
  const gigs = useQuery(q.gigs());
  const [city, setCity] = useState("Indore");
  const radius = 25;
  const [show, setShow] = useState({ job: true, gig: true, employer: true });
  const [activeId, setActiveId] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <PageHeader title="Jobs in My City" description="Jobs, local gigs and employers in the city you choose." />
      <IllustrativeNote>{env.useMocks ? "Distances and positions are sample values. Live location and a real map are added with the backend." : "Listings are grouped by city. The Android app does not use your device location."}</IllustrativeNote>
      <div className="surface grid gap-4 p-4 sm:grid-cols-[14rem_auto] sm:items-end">
        <FilterSelect label="City" includeAll={false} value={city} options={CITIES} onChange={(v) => { setCity(v); setActiveId(null); }} />
        <div className="flex flex-wrap gap-2" role="group" aria-label="Marker types">
          {(["job", "gig", "employer"] as const).map((kind) => <Button key={kind} size="sm" variant={show[kind] ? "default" : "outline"} aria-pressed={show[kind]} onClick={() => setShow((s) => ({ ...s, [kind]: !s[kind] }))}>{kind === "job" ? "Jobs" : kind === "gig" ? "Local gigs" : "Employers"}</Button>)}
        </div>
      </div>
      <Async query={jobs} loading={<LoadingRows />}>
        {(allJobs) => {
          const nearJobs = allJobs.filter((j) => j.city === city).slice(0, 12);
          const nearGigs = (gigs.data ?? []).filter((g) => g.city === city || g.remote).slice(0, 8);
          const markers: RadarMarker[] = [
            ...(show.job ? nearJobs.map((j, i): RadarMarker => ({ id: j.id, label: j.title, kind: "job", distanceKm: 4 + (i % 6), bearing: (i * 47 + 20) % 360 })) : []),
            ...(show.gig ? nearGigs.map((gig, i): RadarMarker => ({ id: gig.id, label: gig.title, kind: "gig", distanceKm: 5 + (i % 5), bearing: (i * 71 + 190) % 360 })) : []),
            ...(show.employer ? nearJobs.slice(0, 3).map((j, i): RadarMarker => ({ id: `emp-${j.companyId}`, label: j.company, kind: "employer", distanceKm: 3 + i, bearing: (i * 113 + 300) % 360 })) : []),
          ];
          return (
            <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
              <MapPlaceholder markers={markers} radiusKm={radius} activeId={activeId} onSelect={setActiveId} />
              <div className="space-y-6">
                <Panel title={`Nearby jobs in ${city}`}>
                  {!show.job || nearJobs.length === 0 ? <EmptyState icon={MapPin} title="No jobs in this city" description="Choose another city to see more openings." /> : (
                    <ul className="space-y-2">{nearJobs.map((j) => (
                      <li key={j.id}><Link to="/jobs/$jobId" params={{ jobId: j.id }} onMouseEnter={() => setActiveId(j.id)} className={cn("grid grid-cols-[minmax(0,1fr)_auto] gap-2 rounded-xl border p-3", activeId === j.id ? "border-primary bg-accent" : "border-border hover:border-primary")}><span className="min-w-0"><span className="block truncate text-sm font-medium text-foreground">{j.title}</span><span className="block truncate text-xs text-muted-foreground">{j.company} · {formatSalaryRange(j.salaryMin, j.salaryMax)}</span></span><Pill tone="info">{j.city}</Pill></Link></li>
                    ))}</ul>
                  )}
                </Panel>
                <Panel title="Local gigs">
                  {!show.gig || nearGigs.length === 0 ? <EmptyState icon={Zap} title="No local gigs in this city" /> : (
                    <ul className="space-y-2">{nearGigs.map((gig) => (
                      <li key={gig.id}><Link to="/gigs/$gigId" params={{ gigId: gig.id }} onMouseEnter={() => setActiveId(gig.id)} className={cn("grid grid-cols-[minmax(0,1fr)_auto] gap-2 rounded-xl border p-3", activeId === gig.id ? "border-primary bg-accent" : "border-border hover:border-primary")}><span className="min-w-0"><span className="block truncate text-sm font-medium text-foreground">{gig.title}</span><span className="block truncate text-xs text-muted-foreground">{gig.category} · {formatINR(gig.pay)} {gig.payUnit}</span></span><Pill tone="brand">{gig.city}</Pill></Link></li>
                    ))}</ul>
                  )}
                </Panel>
              </div>
            </div>
          );
        }}
      </Async>
    </div>
  );
}
