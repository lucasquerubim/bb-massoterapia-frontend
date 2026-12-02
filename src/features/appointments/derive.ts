import { toHHmm, toISODate } from "@/lib/clock";
import { isActiveAppointment, type Appointment } from "./types";

/** Corte ÚNICO de "já passou" (data + hora ≤ agora): usado pelo próximo agendamento e pelo Histórico. */
export function hasPassed(a: Pick<Appointment, "date" | "time">, now: Date): boolean {
  return `${a.date}T${a.time}` <= `${toISODate(now)}T${toHHmm(now)}`;
}

/**
 * Histórico = derivação pura dos agendamentos (mesma fonte do resto do sistema). Regras dos mocks, todas A VALIDAR com o
 * back-end/design (o design só mostra REALIZADA e CANCELADA e não define como uma sessão passa a REALIZADA):
 *  - REALIZADA e CANCELADA entram (canceladas ficam visíveis, inclusive futuras — spec §9);
 *  - ativos (AGENDADO/CONFIRMADO) cujo horário já passou entram como REALIZADA;
 *  - ativos futuros NÃO entram;
 *  - ordem: do mais recente ao mais antigo (ordem do design), desempate estável por id.
 */
export function buildHistory(appointments: Appointment[], now: Date): Appointment[] {
  return appointments
    .flatMap((a): Appointment[] => {
      if (!isActiveAppointment(a)) return [a];
      return hasPassed(a, now) ? [{ ...a, status: "REALIZADA" }] : [];
    })
    .sort((a, b) => `${b.date}T${b.time}`.localeCompare(`${a.date}T${a.time}`) || a.id.localeCompare(b.id));
}
