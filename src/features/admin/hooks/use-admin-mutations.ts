import { useMutation, useQueryClient } from "@tanstack/react-query";
import { adminService } from "../services";
import type { CreateSlotInput, UpdateSlotInput } from "../types";

/** Toda mutação invalida painel, disponibilidade do colaborador e agendamentos: nenhuma tela fica velha. */
function useInvalidating<TVars, TData>(mutationFn: (vars: TVars) => Promise<TData>) {
  const client = useQueryClient();
  return useMutation({
    mutationFn,
    onSettled: async () => {
      await Promise.all(
        ["admin", "scheduling", "appointments"].map((key) => client.invalidateQueries({ queryKey: [key] })),
      );
    },
  });
}

export const useCreateSlot = () => useInvalidating((input: CreateSlotInput) => adminService.createSlot(input));
export const useUpdateSlot = () =>
  useInvalidating(({ id, ...input }: UpdateSlotInput & { id: string }) => adminService.updateSlot(id, input));
export const useBlockSlot = () => useInvalidating((id: string) => adminService.blockSlot(id));
