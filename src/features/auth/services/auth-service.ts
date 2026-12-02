import type { Credentials, Role, Session } from "../types";

/**
 * Contrato de autenticação consumido pela UI. Hoje só existe o adapter mock (`mock-auth-service.ts`);
 * o adapter real (JWT) substituirá este sem mudar telas. Endpoints de login: sem endpoint real no back-end
 * atual (A VALIDAR — ver docs/FRONTEND_ARCHITECTURE.md).
 */
export interface AuthService {
  signIn(role: Role, credentials?: Credentials): Promise<Session>;
  signOut(): Promise<void>;
  /** Referência estável entre chamadas (seguro para `useSyncExternalStore`). */
  getSession(): Session | null;
  subscribe(listener: () => void): () => void;
}
