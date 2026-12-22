import { useQuery } from "@tanstack/react-query";
import { services } from "@/services";
import { q } from "./queries";
import { useAction } from "./use-action";

export function useSavedJobs() {
  const saved = useQuery(q.savedJobIds());
  const toggle = useAction((jobId: string) => services.jobs.toggleSaved(jobId), { invalidate: ["saved"] });
  const ids = saved.data ?? [];
  return { ids, isSaved: (jobId: string) => ids.includes(jobId), toggle: (jobId: string) => toggle.mutate(jobId) };
}
