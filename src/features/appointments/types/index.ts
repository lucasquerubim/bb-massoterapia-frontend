export type AppointmentStatus = "AGENDADO" | "CONFIRMADO" | "REALIZADA" | "CANCELADA";

/** Campos da seção 11 do handoff (AppointmentCard). `date` = "YYYY-MM-DD" (dia local), `time` = "HH:mm". */
export type Appointment = {
  id: string;
  date: string;
  time: string;
  therapistName: string;
  location: string;
  durationMinutes: number;
  status: AppointmentStatus;
  /** Quem agendou (exibido na Agenda administrativa). Mock: constante isolada — A VALIDAR (viria da sessão). */
  collaboratorName: string;
  notes?: string;
};

/** Entrada de novo agendamento. `notes` = "Observações (opcional)" do formulário. */
export type BookInput = { date: string; time: string; notes?: string; therapistId?: string | null };

/** Agendamento que ainda ocupa horário e pode ser cancelado. */
export const isActiveAppointment = (a: Pick<Appointment, "status">): boolean =>
  a.status === "AGENDADO" || a.status === "CONFIRMADO";
