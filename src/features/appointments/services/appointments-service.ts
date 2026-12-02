import type { Appointment, BookInput } from "../types";

/**
 * Contrato de dados de agendamentos consumido pelos hooks. Hoje só existe o adapter mock. Regras de agenda (horário
 * ocupado, agendamento inexistente…) vivem no adapter e chegam à UI como `AppError` — nunca na UI.
 * Dependências futuras de API (A VALIDAR): o back-end atual só tem `POST /agendamentos`, `GET /agendamentos` e
 * `PATCH /agendamentos/{id}/status`; "próximo agendamento", cancelar (via status) e REMARCAR (ação única) não têm
 * endpoint dedicado. O adapter real decidirá como derivá-los. Não inventar contrato aqui.
 */
export interface AppointmentsService {
  /** Próxima sessão ativa do colaborador, ou `null`. */
  getNext(): Promise<Appointment | null>;
  getById(id: string): Promise<Appointment | null>;
  /** Sessões passadas e canceladas, da mais recente à mais antiga. O adapter real devolverá o status definitivo. */
  getHistory(): Promise<Appointment[]>;
  /** Falha com `SLOT_UNAVAILABLE` se o horário não estiver mais livre. */
  book(input: BookInput): Promise<Appointment>;
  cancel(id: string): Promise<Appointment>;
}
