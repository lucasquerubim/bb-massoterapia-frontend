import { useMutation } from "@tanstack/react-query";
import { chatService } from "../services";
import type { ChatSlot } from "../types";

/** Valida a escolha do usuário no assistente (não altera dados). */
export const useCheckSlot = () => useMutation({ mutationFn: (slot: Pick<ChatSlot, "date" | "time">) => chatService.checkSlot(slot) });
