import type { Appointment } from "@/features/appointments/types";
import { isActiveAppointment } from "@/features/appointments/types";
import type { Slot } from "@/features/scheduling/types";
import type { AdminSlot, AgendaEntry, SlotStatus, WeekDay } from "./types";

/*
 * Derivações PURAS do painel sobre o db único (camada de mock; com API real o back-end devolve isto pronto).
 * Um slot é `busy` quando há agendamento ativo nele; senão `blocked` (se bloqueado) ou `free`. Um slot bloqueado DEPOIS de
 * agendado continua `busy` e o agendamento permanece (o que fazer nesse caso é A DEFINIR — não se cancela em silêncio).
 */
export function activeAppointmentAt(slot: Pick<Slot, "date" | "time">, appointments: Appointment[]): Appointment | undefined {
  return appointments.find((a) => isActiveAppointment(a) && a.date === slot.date && a.time === slot.time);
}

export function slotStatus(slot: Slot, appointments: Appointment[]): SlotStatus {
  if (activeAppointmentAt(slot, appointments)) return "busy";
  return slot.blocked ? "blocked" : "free";
}

export function toAdminSlot(slot: Slot, appointments: Appointment[]): AdminSlot {
  return { id: slot.id, date: slot.date, time: slot.time, endTime: slot.endTime, therapistName: slot.therapistName, status: slotStatus(slot, appointments) };
}

/** Linhas da Agenda de um dia, por horário. */
export function buildAgenda(date: string, slots: Slot[], appointments: Appointment[]): AgendaEntry[] {
  return slots
    .filter((s) => s.date === date)
    .sort((a, b) => a.time.localeCompare(b.time))
    .map((slot): AgendaEntry => {
      const appointment = activeAppointmentAt(slot, appointments);
      if (appointment) {
        return {
          slotId: slot.id,
          time: slot.time,
          status: appointment.status === "CONFIRMADO" ? "CONFIRMADO" : "AGENDADO",
          therapistName: appointment.therapistName,
          collaboratorName: appointment.collaboratorName,
        };
      }
      return { slotId: slot.id, time: slot.time, status: slot.blocked ? "BLOQUEADO" : "LIVRE", therapistName: slot.therapistName };
    });
}

/** Grade semanal: um dia por coluna, com os horários e seus status. */
export function buildWeek(dates: string[], slots: Slot[], appointments: Appointment[]): WeekDay[] {
  return dates.map((date) => ({
    date,
    slots: slots
      .filter((s) => s.date === date)
      .sort((a, b) => a.time.localeCompare(b.time))
      .map((s) => ({ id: s.id, time: s.time, status: slotStatus(s, appointments) })),
  }));
}
