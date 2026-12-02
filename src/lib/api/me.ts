/*
 * Usuário do token. `POST /agendamentos` exige `colaborador_id` e a sessão do front (`Session`) não o guarda —
 * então ele é lido de `/auth/me` e memoizado por token (uma chamada por sessão, não por tela).
 */
import { AppError } from "@/lib/errors";
import { request } from "./client";
import type { UsuarioAutenticadoDTO } from "./dto";
import { readToken } from "./token-store";

let cache: { token: string; user: UsuarioAutenticadoDTO } | null = null;

export async function getCurrentUser(): Promise<UsuarioAutenticadoDTO> {
  const token = readToken();
  if (!token) throw new AppError("UNAUTHORIZED", "Sem token: faça login.");
  if (cache?.token === token) return cache.user;

  const user = await request<UsuarioAutenticadoDTO>("/auth/me");
  cache = { token, user };
  return user;
}

/** `colaborador_id` do usuário logado. Admin não tem vínculo de colaborador. */
export async function getColaboradorId(): Promise<string> {
  const user = await getCurrentUser();
  if (!user.colaborador_id) {
    throw new AppError("UNAUTHORIZED", "Conta sem colaborador vinculado não agenda sessões.");
  }
  return user.colaborador_id;
}

export const resetCurrentUserCache = (): void => {
  cache = null;
};
