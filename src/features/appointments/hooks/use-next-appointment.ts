import { useQuery } from "@tanstack/react-query";
import { appointmentsService } from "../services";

export function useNextAppointment() {
  const query = useQuery({
    queryKey: ["appointments", "next"],
    queryFn: () => appointmentsService.getNext(),
    retry: false,
  });
  return { data: query.data, isLoading: query.isPending, error: query.error, refetch: query.refetch };
}
