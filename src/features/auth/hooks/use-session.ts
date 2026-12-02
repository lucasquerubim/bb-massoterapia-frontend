import { useSyncExternalStore } from "react";
import { authService } from "../services";
import type { Session } from "../types";

/** Sessão atual (client). `null` no servidor e na primeira renderização — evita mismatch de hidratação. */
export function useSession(): Session | null {
  return useSyncExternalStore(authService.subscribe, authService.getSession, () => null);
}
