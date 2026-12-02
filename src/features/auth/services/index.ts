import type { AuthService } from "./auth-service";
import { apiAuthService } from "./api-auth-service";

// O app mobile fala sempre com a API real; não existe adapter de mock aqui.
export const authService: AuthService = apiAuthService;
export { loadSession } from "./api-auth-service";
export { setStoredSession } from "./session-store";
export type { AuthService };
