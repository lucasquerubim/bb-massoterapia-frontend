import { request, requestOrNull } from "@/lib/api/client";
import { durationMinutes, toHHmm, type AgendamentoDTO, type AgendamentoStatusDTO } from "@/lib/api/dto";
import { resolveFreeHorario } from "@/lib/api/horarios";
import { getColaboradorId } from "@/lib/api/me";
import { SEM_PROFISSIONAL, therapistNames } from "@/lib/api/pessoas";
import { now } from "@/lib/clock";
import { AppError } from "@/lib/errors";
import { buildHistory, hasPassed } from "../derive";
import { isActiveAppointment, type Appointment, type AppointmentStatus } from "../types";
import type { AppointmentsService } from "./appointments-service";

/*
 * Agendamentos sobre `/agendamentos`. Decisões de contrato (ver docs/API_INTEGRATION.md):
 *  - "próximo agendamento" não tem endpoint: derivado de `GET /agendamentos/me` (ativo, futuro, o mais próximo);
 *  - histórico: derivado da mesma lista, com `buildHistory` — a MESMA regra do mock, reaproveitada de propósito,
 *    para que a tela não mude de comportamento ao trocar a fonte de dados;
 *  - cancelar: `PATCH /agendamentos/{id}/status` com CANCELADO;
 *  - remarcar: `PATCH /agendamentos/{id}/horario` — ação única e transacional no back-end. Remarcar como
 *    "cancela + cria" no cliente perderia a vaga nova entre as duas chamadas.
 */

/** O back-end não guarda local da sessão; o design mostra um fixo. A VALIDAR: virar campo do horário. */
const LOCAL_SESSAO = "Sala de bem-estar, 4º andar";

/*
 * AGENDADO  → "AGENDADO"  (ativo)
 * CONCLUIDO → "REALIZADA"
 * CANCELADO → "CANCELADA"
 * FALTOU    → "CANCELADA" (o design não tem estado de falta — A VALIDAR com o design)
 */
const STATUS: Record<AgendamentoStatusDTO, AppointmentStatus> = {
  AGENDADO: "AGENDADO",
  CONCLUIDO: "REALIZADA",
  CANCELADO: "CANCELADA",
  FALTOU: "CANCELADA",
};

function toAppointment(
  dto: AgendamentoDTO,
  therapists: Map<string, string>,
  collaboratorName: string,
): Appointment {
  return {
    id: dto.id,
    date: dto.data_agendamento,
    time: toHHmm(dto.hora_inicio),
    therapistName: (dto.massoterapeuta_id && therapists.get(dto.massoterapeuta_id)) || SEM_PROFISSIONAL,
    location: LOCAL_SESSAO,
    durationMinutes: durationMinutes(dto.hora_inicio, dto.hora_fim),
    status: STATUS[dto.status],
    collaboratorName,
  };
}

/** Lista do colaborador logado, já no formato da UI. */
async function listMine(): Promise<Appointment[]> {
  const colaboradorId = await getColaboradorId();
  const [dtos, therapists] = await Promise.all([
    request<AgendamentoDTO[]>("/agendamentos/me"),
    therapistNames(),
  ]);
  // O nome do próprio colaborador não é exibido nas telas dele; a Agenda admin usa o adapter de admin.
  return dtos
    .filter((d) => d.colaborador_id === colaboradorId)
    .map((d) => toAppointment(d, therapists, ""));
}

export const apiAppointmentsService: AppointmentsService = {
  async getNext() {
    const current = now();
    const upcoming = (await listMine())
      .filter((a) => isActiveAppointment(a) && !hasPassed(a, current))
      .sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`));
    return upcoming[0] ?? null;
  },

  async getById(id) {
    const [dto, therapists] = await Promise.all([
      requestOrNull<AgendamentoDTO>(`/agendamentos/${id}`),
      therapistNames(),
    ]);
    return dto ? toAppointment(dto, therapists, "") : null;
  },

  async getHistory() {
    return buildHistory(await listMine(), now());
  },

  async book({ date, time, notes, therapistId }) {
    if (notes?.trim()) {
      // Registrado de propósito: o campo "Observações" não tem destino no back-end (A VALIDAR).
      console.warn('[ecofit] "Observações" não é enviado: POST /agendamentos não tem campo para isso.');
    }
    const [colaboradorId, vaga] = await Promise.all([
      getColaboradorId(),
      resolveFreeHorario(date, time, therapistId ?? undefined),
    ]);
    const dto = await request<AgendamentoDTO>("/agendamentos", {
      method: "POST",
      body: { colaborador_id: colaboradorId, horario_id: vaga.id },
      // 409 aqui é vaga tomada entre a consulta e o POST, ou regra de intervalo mínimo entre sessões.
      errorMap: { 409: "SLOT_UNAVAILABLE" },
    });
    return toAppointment(dto, await therapistNames(), "");
  },

  async cancel(id) {
    const dto = await request<AgendamentoDTO>(`/agendamentos/${id}/status`, {
      method: "PATCH",
      body: { status: "CANCELADO" },
      errorMap: { 404: "NOT_FOUND", 409: "NOT_FOUND" },
    });
    if (dto.status !== "CANCELADO") throw new AppError("UNKNOWN", "Cancelamento não aplicado.");
    return toAppointment(dto, await therapistNames(), "");
  },
};
