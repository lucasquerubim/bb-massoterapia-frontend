/*
 * Sessão em memória, com assinantes — substitui o cookie `ecofit_session` da web.
 * No app não existe servidor para ler cookie: a proteção de rota acontece no layout do Expo Router,
 * lendo esta sessão. A credencial (JWT) mora no Secure Store; aqui só fica o que a UI exibe.
 *
 * `getSession` devolve a MESMA referência entre chamadas: `useSyncExternalStore` compara por identidade.
 */
import type { Session } from "../types";

let atual: Session | null = null;
const listeners = new Set<() => void>();

export function subscribeToSession(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const getStoredSession = (): Session | null => atual;

export function setStoredSession(session: Session | null): void {
  atual = session;
  listeners.forEach((l) => l());
}
