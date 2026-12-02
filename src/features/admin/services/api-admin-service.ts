import { request } from "@/lib/api/client";
import type { AgendamentoDTO, BloqueioDTO, DisponibilidadeDTO, HorarioDTO } from "@/lib/api/dto";
import { getHorario, listHorarios } from "@/lib/api/horarios";
import { collaboratorNames, listMassoterapeutas, therapistNames } from "@/lib/api/pessoas";
import { toAppointmentLike, toSlot } from "@/lib/api/slots";
import { uuid } from "@/lib/api/uuid";
import { addBusinessDays, now, toISODate } from "@/lib/clock";
import { AppError } from "@/lib/errors";
import { buildAgenda, buildWeek, toAdminSlot } from "../derive";
import type { AdminService } from "./admin-service";
import type { Therapist } from "../types";

/*
 * Painel administrativo sobre `/horarios`, `/agendamentos` e `/massoterapeutas`.
 * Agenda e grade semanal não têm endpoint consolidado: são derivadas com as MESMAS funções puras do mock
 * (`../derive`), as mesmas que a web usa — a visão derivada é idêntica nas duas plataformas.
 *
 * Sem endpoint no back-end (ver docs/INTEGRACAO.md):
 *  - trocar o massoterapeuta de um horário: nem `POST /horarios` nem um PATCH aceitam `massoterapeuta_id`;
 *  - por isso `updateSlot` falha com NOT_SUPPORTED em vez de fingir sucesso.
 *
 * A agenda é GERADA automaticamente pelo back-end numa janela de 31 dias, na grade fixa de
 * `agenda_permite` (migration 007). Cadastrar horário à mão continua possível, mas tende a
 * colidir com o que já foi gerado; bloquear é hoje a ação principal da administração.
 */

/** O back-end não guarda local; a Agenda mostra o mesmo texto do design. */
const LOCAL_SESSAO = "Sala de bem-estar, 4º andar";

/** Motivo enviado ao bloquear: o design não tem campo para isso (A VALIDAR). */
const MOTIVO_BLOQUEIO = "Bloqueado pela administração";

/** Mesma janela do colaborador: 5 dias úteis a partir de amanhã. */
const weekDates = (today: Date): string[] =>
  Array.from({ length: 5 }, (_, i) => toISODate(addBusinessDays(today, i + 1)));

async function contexto(horarios: HorarioDTO[], agendamentos: AgendamentoDTO[]) {
  const [therapists, collaborators] = await Promise.all([therapistNames(), collaboratorNames()]);
  return {
    slots: horarios.map((h) => toSlot(h, therapists)),
    appointments: agendamentos.map((a) => toAppointmentLike(a, therapists, collaborators, LOCAL_SESSAO)),
  };
}

export const apiAdminService: AdminService = {
  async getAgenda() {
    const date = toISODate(now());
    const [horarios, agendamentos] = await Promise.all([
      listHorarios({ dia: date }),
      request<AgendamentoDTO[]>("/agendamentos"),
    ]);
    const { slots, appointments } = await contexto(horarios, agendamentos);
    return { date, entries: buildAgenda(date, slots, appointments) };
  },

  async getWeek() {
    const dates = weekDates(now());
    const [horarios, agendamentos] = await Promise.all([
      listHorarios({ dataInicio: dates[0], dataFim: dates[dates.length - 1] }),
      request<AgendamentoDTO[]>("/agendamentos"),
    ]);
    const { slots, appointments } = await contexto(horarios, agendamentos);
    return buildWeek(dates, slots, appointments);
  },

  async getSlot(id) {
    const horario = await getHorario(id);
    if (!horario) return null;
    const [agendamentos, therapists] = await Promise.all([
      request<AgendamentoDTO[]>("/agendamentos"),
      therapistNames(),
    ]);
    const { appointments } = await contexto([], agendamentos);
    return toAdminSlot(toSlot(horario, therapists), appointments);
  },

  async createSlot({ date, startTime, endTime, therapistName }) {
    if (therapistName) {
      // Registrado: o design pede o massoterapeuta na criação, o endpoint não tem o campo (A VALIDAR).
      console.warn("[ecofit] massoterapeuta não enviado: POST /horarios não aceita massoterapeuta_id.");
    }
    // `chave_idempotencia` é exigida pelo back-end e torna o POST repetível sem duplicar o lote.
    // 409 aqui quase sempre é "intervalo já cadastrado": a agenda é gerada automaticamente na
    // janela de 31 dias, então o intervalo costuma já existir. Texto próprio em SLOT_CONFLICT.
    const lote = await request<DisponibilidadeDTO>("/horarios", {
      method: "POST",
      body: {
        chave_idempotencia: uuid(),
        data: date,
        hora_inicio: startTime,
        hora_fim: endTime,
        capacidade: 1, // A DEFINIR no design: o formulário não tem campo de capacidade.
        disponivel: true,
      },
      errorMap: { 409: "SLOT_CONFLICT", 422: "SLOT_CONFLICT" },
    });
    const vaga = lote.vagas[0];
    if (!vaga) throw new AppError("UNKNOWN", "Lote criado sem vagas.");
    return toAdminSlot(toSlot(vaga, await therapistNames()), []);
  },

  async updateSlot() {
    throw new AppError("NOT_SUPPORTED", "Trocar o massoterapeuta de um horário não existe na API.");
  },

  async blockSlot(id) {
    // O back-end não bloqueia a vaga por um campo dela: bloqueio é um registro próprio
    // (`bloqueios_agenda`, migration 007) por data e faixa de hora. A view `vagas_agenda`
    // passa a devolver a vaga como indisponível, então basta reler o horário depois.
    const vaga = await getHorario(id);
    if (!vaga) throw new AppError("NOT_FOUND");

    await request<BloqueioDTO>("/horarios/bloqueios", {
      method: "POST",
      body: {
        chave_idempotencia: uuid(),
        data: vaga.data,
        hora_inicio: vaga.hora_inicio,
        hora_fim: vaga.hora_fim,
        // O endpoint exige motivo (1–200 caracteres) e o design não tem esse campo: texto fixo.
        // A VALIDAR com o design — a administração provavelmente quer escrever o motivo.
        motivo: MOTIVO_BLOQUEIO,
      },
      errorMap: { 404: "NOT_FOUND", 409: "SLOT_CONFLICT" },
    });

    const atualizado = await getHorario(id);
    if (!atualizado) throw new AppError("NOT_FOUND");
    return toAdminSlot(toSlot(atualizado, await therapistNames()), []);
  },

  async getTherapists(): Promise<Therapist[]> {
    const lista = await listMassoterapeutas();
    return lista
      .filter((m) => m.ativo) // o tipo do front só tem "ATIVA"
      .map((m) => ({
        id: m.id,
        name: m.nome,
        initials: initials(m.nome),
        specialty: "Massoterapia", // não existe na API publicada
        status: "ATIVA" as const,
      }));
  },

};

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "??";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0]}${parts[parts.length - 1]![0]}`.toUpperCase();
}
