import { useQuery } from "@tanstack/react-query";
import { appointmentsService } from "../services";

export function useHistory() {
  const query = useQuery({
    queryKey: ["appointments", "history"],
    queryFn: () => appointmentsService.getHistory(),
    retry: false,
  });
  return { data: query.data, isLoading: query.isPending, error: query.error, refetch: query.refetch };
}
