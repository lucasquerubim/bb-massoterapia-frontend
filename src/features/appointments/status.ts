import type { AppointmentStatus } from "./types";

/** Rótulos exibidos na UI (texto do design). Mapa explícito para não expor o enum cru — textos A DEFINIR. */
const LABELS: Record<AppointmentStatus, string> = {
  AGENDADO: "AGENDADO",
  CONFIRMADO: "CONFIRMADO",
  REALIZADA: "REALIZADA",
  CANCELADA: "CANCELADA",
};

export const statusLabel = (status: AppointmentStatus): string => LABELS[status];
