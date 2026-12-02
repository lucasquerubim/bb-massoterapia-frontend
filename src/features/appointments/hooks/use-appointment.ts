import { useQuery } from "@tanstack/react-query";
import { appointmentsService } from "../services";

/** Agendamento por id (vindo da URL). Sem `id`, não consulta e devolve `null` (a tela mostra o estado neutro). */
export function useAppointment(id: string | undefined) {
  const query = useQuery({
    queryKey: ["appointments", "detail", id ?? null],
    queryFn: () => appointmentsService.getById(id as string),
    enabled: Boolean(id),
    retry: false,
  });
  if (!id) return { data: null, isLoading: false, error: null, refetch: query.refetch };
  return { data: query.data, isLoading: query.isPending, error: query.error, refetch: query.refetch };
}
