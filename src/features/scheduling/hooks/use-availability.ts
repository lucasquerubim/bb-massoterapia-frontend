import { useQuery } from "@tanstack/react-query";
import { schedulingService } from "../services";

export function useAvailability() {
  const query = useQuery({
    queryKey: ["scheduling", "availability"],
    queryFn: () => schedulingService.getAvailability(),
    retry: false,
  });
  return { data: query.data, isLoading: query.isPending, error: query.error, refetch: query.refetch };
}
