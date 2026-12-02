/*
 * Consultas de vagas (`/horarios`) usadas por mais de uma feature (disponibilidade e agendamentos).
 * Mora em `lib/` porque features não se importam entre si fora do `index.ts` (convenção do projeto).
 */
import { AppError } from "@/lib/errors";
import { request, requestOrNull } from "./client";
import { toHHmm, type HorarioDTO } from "./dto";

export type HorarioQuery = {
  /** Dia exato ("YYYY-MM-DD"). Tem precedência sobre o intervalo no back-end. */
  dia?: string;
  dataInicio?: string;
  dataFim?: string;
  /** `true` só livres, `false` só ocupados, omitido todos. */
  disponivel?: boolean;
};

export function listHorarios(query: HorarioQuery = {}): Promise<HorarioDTO[]> {
  return request<HorarioDTO[]>("/horarios", {
    query: {
      data: query.dia,
      data_inicio: query.dataInicio,
      data_fim: query.dataFim,
      disponivel: query.disponivel,
    },
  });
}

export const getHorario = (id: string): Promise<HorarioDTO | null> =>
  requestOrNull<HorarioDTO>(`/horarios/${id}`);

/** Horas "HH:mm" distintas e ordenadas. Várias vagas (capacidade > 1) compartilham a mesma hora. */
export function distinctTimes(horarios: HorarioDTO[]): string[] {
  return [...new Set(horarios.map((h) => toHHmm(h.hora_inicio)))].sort();
}

/**
 * Vaga livre em data+hora. O front trabalha com data/hora (o design não expõe vaga);
 * `POST /agendamentos` exige `horario_id`, então a resolução acontece aqui, o mais tarde possível.
 */
export async function resolveFreeHorario(
  date: string,
  time: string,
  therapistId?: string,
): Promise<HorarioDTO> {
  const livres = await listHorarios({ dia: date, disponivel: true });
  const naHora = livres.filter((h) => toHHmm(h.hora_inicio) === time);
  // Com profissional escolhido, a vaga dele vem primeiro; senão vale qualquer uma da mesma hora
  // (a agenda automática cria vagas sem profissional definido).
  const vaga = (therapistId ? naHora.find((h) => h.massoterapeuta_id === therapistId) : undefined) ?? naHora[0];
  if (!vaga) throw new AppError("SLOT_UNAVAILABLE");
  return vaga;
}
