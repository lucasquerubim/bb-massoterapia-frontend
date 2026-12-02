import { useQuery } from "@tanstack/react-query";
import { schedulingService } from "../services";

export function useBookableDates() {
  const query = useQuery({
    queryKey: ["scheduling", "dates"],
    queryFn: () => schedulingService.getBookableDates(),
    retry: false,
  });
  return { data: query.data, isLoading: query.isPending, error: query.error, refetch: query.refetch };
}
