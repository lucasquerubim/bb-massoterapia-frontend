/*
 * Formas devolvidas pelo back-end (FastAPI), transcritas de `app/schemas/*.py`. São o contrato de entrada
 * dos adapters: nada fora de `lib/api` e dos adapters conhece estes nomes em português.
 * Datas: "YYYY-MM-DD". Horas: "HH:MM:SS" (o back serializa `time` completo; os adapters cortam para "HH:mm").
 */

/** O back-end removeu o perfil `terceirizada` (migration 006_remover_terceirizada). */
export type UsuarioRoleDTO = "colaborador" | "admin";

export type TokenResponseDTO = { access_token: string; token_type: string };

export type UsuarioAutenticadoDTO = {
  id: string;
  colaborador_id: string | null;
  email: string;
  role: UsuarioRoleDTO;
  ativo: boolean;
};

export type ColaboradorDTO = {
  id: string;
  nome: string;
  matricula: string;
  email: string;
  setor: string | null;
  ativo: boolean;
  criado_em: string;
};

export type MassoterapeutaDTO = {
  id: string;
  nome: string;
  email: string | null;
  ativo: boolean;
  criado_em: string;
};

/** Uma vaga. `disponibilidade_id` agrupa as vagas criadas no mesmo lote (capacidade). */
export type HorarioDTO = {
  id: string;
  massoterapeuta_id: string | null;
  disponibilidade_id: string;
  numero_vaga: number;
  data: string;
  hora_inicio: string;
  hora_fim: string;
  disponivel: boolean;
  criado_em: string;
};

export type DisponibilidadeDTO = {
  id: string;
  data: string;
  hora_inicio: string;
  hora_fim: string;
  capacidade: number;
  vagas: HorarioDTO[];
};

export type AgendamentoStatusDTO = "AGENDADO" | "CANCELADO" | "CONCLUIDO" | "FALTOU";

export type AgendamentoDTO = {
  id: string;
  colaborador_id: string;
  massoterapeuta_id: string | null;
  horario_id: string;
  data_agendamento: string;
  hora_inicio: string;
  hora_fim: string;
  status: AgendamentoStatusDTO;
  criado_em: string;
  atualizado_em: string;
};

export type AgendamentoGraphResponseDTO = {
  sucesso: boolean;
  mensagem: string;
  interpretacao: string | null;
  agendamento: AgendamentoDTO;
};

/** "09:00:00" | "09:00" → "09:00" */
export const toHHmm = (hora: string): string => hora.slice(0, 5);

/** Minutos entre duas horas "HH:MM[:SS]" do mesmo dia. */
export function durationMinutes(inicio: string, fim: string): number {
  const minutes = (hora: string) => {
    const [h, m] = hora.split(":").map(Number);
    return (h ?? 0) * 60 + (m ?? 0);
  };
  return Math.max(0, minutes(fim) - minutes(inicio));
}

/** Bloqueio de agenda (`/horarios/bloqueios`). Sem hora = dia inteiro. */
export type BloqueioDTO = {
  id: string;
  data: string;
  hora_inicio: string | null;
  hora_fim: string | null;
  motivo: string;
  ativo: boolean;
};
