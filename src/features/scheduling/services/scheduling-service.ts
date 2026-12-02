import type { AvailabilityDay, SchedulingTherapist } from "../types";

/**
 * Contrato de disponibilidade. Adapter real: A VALIDAR (back-end expõe `GET /horarios?disponivel=`; a agregação por dia
 * e a regra de "datas agendáveis" ficarão no adapter). Regras de agenda nunca vivem na UI.
 */
export interface SchedulingService {
  /** Contagem de horários livres por dia (card da Home). */
  getAvailability(): Promise<AvailabilityDay[]>;
  /** Datas ("YYYY-MM-DD") oferecidas pelo formulário de agendamento/remarcação. */
  getBookableDates(): Promise<string[]>;
  /**
   * Datas com ao menos uma vaga livre no mês ("YYYY-MM"). Alimenta o calendário, que não se limita à
   * janela curta de `getBookableDates`: com o intervalo mínimo entre sessões, a próxima data possível
   * costuma cair semanas à frente.
   */
  getMonthDates(month: string): Promise<string[]>;
  /** Horários livres ("HH:mm") de uma data, opcionalmente só os do profissional escolhido. */
  getTimes(date: string, options?: { therapistId?: string }): Promise<string[]>;
  /** Profissionais ativos, para a escolha do colaborador. */
  getTherapists(): Promise<SchedulingTherapist[]>;
}
