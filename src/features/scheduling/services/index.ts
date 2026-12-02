import { apiSchedulingService } from "./api-scheduling-service";
import type { SchedulingService } from "./scheduling-service";

export const schedulingService: SchedulingService = apiSchedulingService;
export type { SchedulingService };
