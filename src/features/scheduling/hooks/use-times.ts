import { useQuery } from "@tanstack/react-query";
import { schedulingService } from "../services";

export function useTimes(date: string | null, therapistId?: string | null) {
  const query = useQuery({
    queryKey: ["scheduling", "times", date, therapistId ?? null],
    queryFn: () => schedulingService.getTimes(date as string, { therapistId: therapistId ?? undefined }),
    enabled: date !== null,
    retry: false,
  });
  return {
    data: query.data,
    isLoading: query.isFetching && query.data === undefined,
    error: query.error,
    refetch: query.refetch,
  };
}
