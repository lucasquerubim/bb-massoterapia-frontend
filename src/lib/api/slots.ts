/*
 * Ponte entre as vagas do back-end (`HorarioDTO`) e os tipos que as derivações puras do front já consomem
 * (`Slot`, `Appointment`). Com isso Home, Agendamento, Agenda e Chat usam a MESMA lógica de derivação com
 * as duas fontes de dados — a troca mock↔api não muda o comportamento das telas.
 */
import type { Appointment } from "@/features/appointments/types";
import type { Slot } from "@/features/scheduling/types";
import { durationMinutes, toHHmm, type AgendamentoDTO, type HorarioDTO } from "./dto";
import { SEM_PROFISSIONAL } from "./pessoas";

/** `disponivel: false` no back-end significa vaga indisponível (bloqueada OU já agendada). */
export function toSlot(dto: HorarioDTO, therapists: Map<string, string>): Slot {
  return {
    id: dto.id,
    date: dto.data,
    time: toHHmm(dto.hora_inicio),
    endTime: toHHmm(dto.hora_fim),
    therapistName: (dto.massoterapeuta_id && therapists.get(dto.massoterapeuta_id)) || SEM_PROFISSIONAL,
    blocked: !dto.disponivel,
  };
}

const STATUS_ATIVO = new Set(["AGENDADO"]);

/** Agendamento no formato das derivações. `collaboratorName` é exibido na Agenda administrativa. */
export function toAppointmentLike(
  dto: AgendamentoDTO,
  therapists: Map<string, string>,
  collaborators: Map<string, string>,
  location: string,
): Appointment {
  return {
    id: dto.id,
    date: dto.data_agendamento,
    time: toHHmm(dto.hora_inicio),
    therapistName: (dto.massoterapeuta_id && therapists.get(dto.massoterapeuta_id)) || SEM_PROFISSIONAL,
    location,
    durationMinutes: durationMinutes(dto.hora_inicio, dto.hora_fim),
    status: STATUS_ATIVO.has(dto.status) ? "AGENDADO" : dto.status === "CONCLUIDO" ? "REALIZADA" : "CANCELADA",
    collaboratorName: collaborators.get(dto.colaborador_id) ?? "",
  };
}
