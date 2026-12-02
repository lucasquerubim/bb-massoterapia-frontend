/*
 * Nomes de massoterapeutas e colaboradores. O back-end devolve só os UUIDs nos agendamentos e horários,
 * e as telas mostram nomes — a tradução acontece aqui, com cache por sessão (listas pequenas e estáveis).
 */
import { request } from "./client";
import type { ColaboradorDTO, MassoterapeutaDTO } from "./dto";

/** Vaga sem profissional definido é cenário previsto no back-end (migração 003). */
export const SEM_PROFISSIONAL = "A definir";

let massoterapeutas: Promise<MassoterapeutaDTO[]> | null = null;
let colaboradores: Promise<ColaboradorDTO[]> | null = null;

export function listMassoterapeutas(): Promise<MassoterapeutaDTO[]> {
  massoterapeutas ??= request<MassoterapeutaDTO[]>("/massoterapeutas").catch((error: unknown) => {
    massoterapeutas = null; // falha não fica cacheada
    throw error;
  });
  return massoterapeutas;
}

/** `GET /colaboradores` é restrito a admin; use apenas em telas do painel. */
export function listColaboradores(): Promise<ColaboradorDTO[]> {
  colaboradores ??= request<ColaboradorDTO[]>("/colaboradores").catch((error: unknown) => {
    colaboradores = null;
    throw error;
  });
  return colaboradores;
}

export async function therapistNames(): Promise<Map<string, string>> {
  const lista = await listMassoterapeutas();
  return new Map(lista.map((m) => [m.id, m.nome]));
}

export async function collaboratorNames(): Promise<Map<string, string>> {
  const lista = await listColaboradores();
  return new Map(lista.map((c) => [c.id, c.nome]));
}

export const resetPessoasCache = (): void => {
  massoterapeutas = null;
  colaboradores = null;
};
