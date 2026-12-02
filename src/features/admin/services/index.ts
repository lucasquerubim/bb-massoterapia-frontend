import type { AdminService } from "./admin-service";
import { apiAdminService } from "./api-admin-service";

export const adminService: AdminService = apiAdminService;
export type { AdminService };
