import { useQuery } from "@tanstack/react-query";
import { schedulingService } from "../services";

/** Datas com vaga livre no mês "YYYY-MM" — uma chamada por mês visitado no calendário. */
export function useMonthAvailability(month: string) {
  const query = useQuery({
    queryKey: ["scheduling", "month", month],
    queryFn: () => schedulingService.getMonthDates(month),
    retry: false,
  });
  return { data: query.data, isLoading: query.isPending, error: query.error, refetch: query.refetch };
}
