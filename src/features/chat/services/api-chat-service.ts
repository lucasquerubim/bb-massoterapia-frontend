import { listHorarios } from "@/lib/api/horarios";
import { therapistNames } from "@/lib/api/pessoas";
import { toSlot } from "@/lib/api/slots";
import { addBusinessDays, nextBusinessDayOnOrAfter, now, toISODate } from "@/lib/clock";
import { buildGroups } from "../derive";
import type { ChatService } from "./chat-service";
import type { ChatSlot, SlotCheck } from "../types";

/*
 * Assistente de agendamento. `POST /graph/agendamentos` (Gemini) AGENDA a partir de texto livre, mas não existe
 * endpoint que apenas SUGIRA horários nem que valide uma escolha — então as sugestões vêm de `/horarios?disponivel=true`
 * e a validação é uma releitura da disponibilidade. O agendamento em si continua pelo fluxo normal
 * (`useBookAppointment` → `POST /agendamentos`), como no mock.
 *
 * O conflito simulado do protótipo (15:00) é regra de MOCK e não é reproduzido aqui: com a API, conflito é conflito real.
 */

/** Vagas livres dos dois primeiros dias úteis, na forma que as derivações puras consomem. */
async function freeSlots() {
  const today = now();
  const first = nextBusinessDayOnOrAfter(today);
  const last = addBusinessDays(first, 1);
  const [horarios, therapists] = await Promise.all([
    listHorarios({ dataInicio: toISODate(first), dataFim: toISODate(last), disponivel: true }),
    therapistNames(),
  ]);
  return { today, slots: horarios.map((h) => toSlot(h, therapists)) };
}

export const apiChatService: ChatService = {
  async getConversation() {
    const { today, slots } = await freeSlots();
    return {
      // Copy do design (o envio de mensagem livre é A DEFINIR; a tela não manda texto para a API ainda).
      userMessage: "Prefiro algo ainda essa semana, de tarde.",
      suggestionsIntro: "Encontrei estes horários disponíveis:",
      groups: buildGroups(today, slots, []), // vaga ocupada já não vem como disponível
    };
  },

  async checkSlot(slot): Promise<SlotCheck> {
    const [horarios, therapists] = await Promise.all([
      listHorarios({ dia: slot.date, disponivel: true }),
      therapistNames(),
    ]);
    const livres = horarios.map((h) => toSlot(h, therapists));
    const escolhido = livres.find((s) => s.time === slot.time);
    if (escolhido) return { status: "available", therapistName: escolhido.therapistName };

    // Conflito real: a vaga saiu da disponibilidade. Alternativas = o que sobrou (mesmo dia primeiro).
    const { today, slots } = await freeSlots();
    const alternatives: ChatSlot[] = buildGroups(today, slots, [])
      .flatMap((g) => g.slots)
      .filter((s) => !(s.date === slot.date && s.time === slot.time))
      .slice(0, 2);
    return { status: "conflict", alternatives };
  },
};
