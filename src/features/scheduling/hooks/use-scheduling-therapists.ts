import { useQuery } from "@tanstack/react-query";
import { schedulingService } from "../services";

/** Profissionais ativos para a escolha do colaborador (`GET /massoterapeutas`). */
export function useSchedulingTherapists() {
  const query = useQuery({
    queryKey: ["scheduling", "therapists"],
    queryFn: () => schedulingService.getTherapists(),
    retry: false,
  });
  return { data: query.data, isLoading: query.isPending, error: query.error, refetch: query.refetch };
}
