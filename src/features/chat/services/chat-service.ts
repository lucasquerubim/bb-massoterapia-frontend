import type { ChatConversation, ChatSlot, SlotCheck } from "../types";

/**
 * Contrato do assistente de agendamento. Hoje só existe o adapter mock. Dependência futura de API (A VALIDAR): o back-end
 * tem `POST /graph/agendamentos` (linguagem natural via Gemini) — o adapter real decidirá como obter sugestões e validar
 * um horário; envio de mensagem livre, "digitando…" e fora-de-escopo são A DEFINIR no design e não fazem parte do contrato.
 */
export interface ChatService {
  getConversation(): Promise<ChatConversation>;
  /** Valida a escolha: confirmável (com o massoterapeuta) ou conflito (com alternativas). */
  checkSlot(slot: Pick<ChatSlot, "date" | "time">): Promise<SlotCheck>;
}
