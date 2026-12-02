import { distinctTimes, listHorarios } from "@/lib/api/horarios";
import { listMassoterapeutas } from "@/lib/api/pessoas";
import { addBusinessDays, addDays, nextBusinessDayOnOrAfter, now, toISODate } from "@/lib/clock";
import { formatWeekdayShort } from "@/lib/dates";
import type { AvailabilityDay, SchedulingTherapist } from "../types";
import type { SchedulingService } from "./scheduling-service";

/*
 * Disponibilidade sobre `GET /horarios?disponivel=true`. No back-end "disponível" já significa vaga livre
 * (a vaga é marcada como ocupada ao agendar), então não há derivação de agendamentos aqui — ao contrário do mock.
 *
 * As janelas (4 dias úteis na Home, 5 a partir de amanhã no formulário) e os rótulos HOJE/AMANHÃ são do design
 * e vivem em `../derive` (funções puras, as mesmas que a web usa). Calendário de dias úteis: `lib/clock`
 * (feriados são A VALIDAR com o back-end).
 */

const AVAILABILITY_DAYS = 4;
const BOOKABLE_DAYS = 5;

function availabilityWindow(today: Date): string[] {
  const first = nextBusinessDayOnOrAfter(today);
  return Array.from({ length: AVAILABILITY_DAYS }, (_, i) => toISODate(addBusinessDays(first, i)));
}

function bookableWindow(today: Date): string[] {
  return Array.from({ length: BOOKABLE_DAYS }, (_, i) => toISODate(addBusinessDays(today, i + 1)));
}

function labelFor(iso: string, today: Date): string {
  if (iso === toISODate(today)) return "HOJE";
  if (iso === toISODate(addDays(today, 1))) return "AMANHÃ";
  return formatWeekdayShort(iso);
}

export const apiSchedulingService: SchedulingService = {
  async getAvailability(): Promise<AvailabilityDay[]> {
    const today = now();
    const dias = availabilityWindow(today);
    // Uma chamada para a janela inteira (o back aceita intervalo), contada por dia no cliente.
    const livres = await listHorarios({
      dataInicio: dias[0],
      dataFim: dias[dias.length - 1],
      disponivel: true,
    });
    return dias.map((iso) => ({
      label: labelFor(iso, today),
      count: livres.filter((h) => h.data === iso).length,
    }));
  },

  async getBookableDates(): Promise<string[]> {
    const today = now();
    const dias = bookableWindow(today);
    const livres = await listHorarios({
      dataInicio: dias[0],
      dataFim: dias[dias.length - 1],
      disponivel: true,
    });
    // O formulário só oferece data que tenha pelo menos uma vaga livre.
    const comVaga = new Set(livres.map((h) => h.data));
    return dias.filter((iso) => comVaga.has(iso));
  },

  async getMonthDates(month: string): Promise<string[]> {
    const [ano, mes] = month.split("-").map(Number);
    const primeiro = new Date(ano ?? 1970, (mes ?? 1) - 1, 1);
    const ultimo = new Date(ano ?? 1970, mes ?? 1, 0);
    const livres = await listHorarios({
      dataInicio: toISODate(primeiro),
      dataFim: toISODate(ultimo),
      disponivel: true,
    });
    return [...new Set(livres.map((h) => h.data))].sort();
  },

  async getTherapists(): Promise<SchedulingTherapist[]> {
    const lista = await listMassoterapeutas();
    return lista
      .filter((m) => m.ativo)
      .map((m) => ({
        id: m.id,
        name: m.nome,
        initials: iniciais(m.nome),
        // A API publicada não tem especialidade nem foto: rótulo fixo, avatar de iniciais.
        specialty: "Massoterapia",
      }));
  },

  async getTimes(date, options): Promise<string[]> {
    const todas = await listHorarios({ dia: date, disponivel: true });
    // Escolher o profissional filtra as vagas dele. A agenda automática cria vagas SEM profissional
    // (migration 003): quando é esse o caso, elas continuam valendo para qualquer escolha, e quem
    // atende é definido pela administração — a tela avisa.
    const doProfissional = options?.therapistId
      ? todas.filter((h) => h.massoterapeuta_id === options.therapistId)
      : todas;
    const livres = doProfissional.length > 0 ? doProfissional : todas.filter((h) => h.massoterapeuta_id === null);
    const times = distinctTimes(livres);

    return times;
  },
};

/** "Juliana Moraes" → "JM". */
function iniciais(nome: string): string {
  const partes = nome.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return "??";
  if (partes.length === 1) return partes[0]!.slice(0, 2).toUpperCase();
  return `${partes[0]![0]}${partes[partes.length - 1]![0]}`.toUpperCase();
}
