import { useMutation, useQueryClient } from "@tanstack/react-query";
import { appointmentsService } from "../services";
import type { BookInput } from "../types";

/** Toda mutação invalida agendamentos e disponibilidade: Home, Próximo agendamento e grades nunca ficam velhos. */
function useInvalidating<TVars, TData>(mutationFn: (vars: TVars) => Promise<TData>) {
  const client = useQueryClient();
  return useMutation({
    mutationFn,
    onSettled: async () => {
      await Promise.all([
        client.invalidateQueries({ queryKey: ["appointments"] }),
        client.invalidateQueries({ queryKey: ["scheduling"] }),
      ]);
    },
  });
}

export const useBookAppointment = () => useInvalidating((input: BookInput) => appointmentsService.book(input));

export const useCancelAppointment = () => useInvalidating((id: string) => appointmentsService.cancel(id));
