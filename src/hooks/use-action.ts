import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { env } from "@/config/env";
import { BackendNotConnectedError } from "@/services";

interface ActionOptions<TResult> {
  /** First segment of each query key to refresh, e.g. ["jobs", "applications"]. */
  invalidate?: string[];
  /** Toast shown on success. The "preview only" note is added automatically. */
  success?: string | ((result: TResult) => string);
  onDone?: (result: TResult) => void;
}

export const PREVIEW_NOTE = "Demo mode — this change lives only in this preview.";

/** Runs a service call, refreshes affected data and reports the outcome honestly. */
export function useAction<TInput, TResult>(
  fn: (input: TInput) => Promise<TResult>,
  options: ActionOptions<TResult> = {},
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: async (result) => {
      await Promise.all(
        (options.invalidate ?? []).map((key) => queryClient.invalidateQueries({ queryKey: [key] })),
      );
      if (options.success) {
        toast.success(
          typeof options.success === "function" ? options.success(result) : options.success,
          env.useMocks ? { description: PREVIEW_NOTE } : undefined,
        );
      }
      options.onDone?.(result);
    },
    onError: (error) => {
      if (error instanceof BackendNotConnectedError) {
        toast.info(`${error.action} is not available yet`, {
          description: "This is a frontend preview. It will work once the backend is connected.",
        });
      } else {
        toast.error(error instanceof Error ? error.message : "Something went wrong.");
      }
    },
  });
}

/** For controls whose real behaviour needs the backend: says so instead of pretending. */
export const notifyBackendNeeded = (action: string): void => {
  toast.info(`${action} is not available yet`, {
    description: "This is a frontend preview. It will work once the backend is connected.",
  });
};
