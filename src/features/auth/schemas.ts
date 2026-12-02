import { z } from "zod";

/**
 * Validação de frontend do login. Apenas obrigatoriedade: o formato da matrícula (o placeholder "00000000" sugere 8
 * dígitos) e regras de senha são A VALIDAR com o back-end — não inventar. Mensagens: copy provisório (A DEFINIR).
 */
export const loginSchema = z.object({
  matricula: z.string().trim().min(1, "Informe sua matrícula."),
  senha: z.string().min(1, "Informe sua senha."),
});

export type LoginValues = z.infer<typeof loginSchema>;
