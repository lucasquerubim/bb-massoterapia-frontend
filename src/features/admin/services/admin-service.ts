import type { AdminSlot, Agenda, CreateSlotInput, Therapist, UpdateSlotInput, WeekDay } from "../types";

/**
 * Contrato do painel administrativo. Hoje só existe o adapter mock. Dependências futuras de API (A VALIDAR): o back-end atual
 * tem `GET/POST /horarios` e `GET/POST /massoterapeutas`, mas NÃO tem editar/bloquear horário nem agenda consolidada;
 * o adapter real decidirá como derivá-los. Não inventar contrato aqui. Regras de horário (duração, intervalo, conflito,
 * recorrência) são A DEFINIR e nunca vivem na UI.
 */
export interface AdminService {
  /** Agenda de hoje. */
  getAgenda(): Promise<Agenda>;
  /** Semana exibida na gestão de horários (mesmos 5 dias úteis oferecidos ao colaborador). */
  getWeek(): Promise<WeekDay[]>;
  getSlot(id: string): Promise<AdminSlot | null>;
  /** Idempotente: se já existir horário na mesma data/hora, devolve o existente. */
  createSlot(input: CreateSlotInput): Promise<AdminSlot>;
  updateSlot(id: string, input: UpdateSlotInput): Promise<AdminSlot>;
  blockSlot(id: string): Promise<AdminSlot>;
  getTherapists(): Promise<Therapist[]>;
}
