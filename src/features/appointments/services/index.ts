import { apiAppointmentsService } from "./api-appointments-service";
import type { AppointmentsService } from "./appointments-service";

export const appointmentsService: AppointmentsService = apiAppointmentsService;
export type { AppointmentsService };
