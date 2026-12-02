import { z } from "zod";

import { valorParaIntervalo } from "./calendario";

/**
 * Validação de frontend do formulário de horário: obrigatoriedade + o intervalo tem de pertencer à
 * grade que o banco aceita (`INTERVALOS_ATENDIMENTO`, cópia de `agenda_permite` na migration 007).
 * Antes o formulário aceitava qualquer hora: hoje isso seria recusado pelo banco com 409.
 * Duração, recorrência e intervalo mínimo continuam decididos pelo back-end, nunca aqui.
 */
export const createSlotSchema = z.object({
  date: z.string().min(1, "Informe a data."),
  /** "09:40-10:10" — um dos intervalos da grade de atendimento. */
  intervalo: z
    .string()
    .min(1, "Escolha o intervalo.")
    .refine((valor) => valorParaIntervalo(valor) !== undefined, "Intervalo fora da grade de atendimento."),
  therapistName: z.string().min(1, "Escolha o massoterapeuta."),
});

export type CreateSlotValues = z.infer<typeof createSlotSchema>;
