/*
 * Grade de atendimento do back-end. Fonte: `public.agenda_permite` em
 * `database/migrations/007_agenda_automatica.sql` — a função que o banco usa para validar, por
 * trigger, qualquer disponibilidade ou agendamento.
 *
 * O banco só aceita estes intervalos, em dias úteis que não sejam feriado nacional. A agenda é
 * gerada automaticamente nesta grade para uma janela de 31 dias, então cadastrar horário à mão
 * costuma devolver "intervalo já cadastrado" — o cadastro só serve quando a geração automática
 * está desligada (`AGENDA_GERACAO_AUTOMATICA=false`) ou falhou em algum dia.
 *
 * Isto não é regra de negócio do app: é uma CÓPIA do contrato do banco, para a tela não oferecer
 * um horário que será recusado. Se a grade mudar na migração, mude aqui também.
 */
export type Intervalo = { startTime: string; endTime: string };

export const INTERVALOS_ATENDIMENTO: Intervalo[] = [
  { startTime: "09:40", endTime: "10:10" },
  { startTime: "10:10", endTime: "10:40" },
  { startTime: "10:40", endTime: "11:10" },
  { startTime: "11:10", endTime: "11:40" },
  { startTime: "13:00", endTime: "13:30" },
  { startTime: "13:30", endTime: "14:00" },
  { startTime: "14:00", endTime: "14:30" },
  { startTime: "14:30", endTime: "15:00" },
  { startTime: "15:00", endTime: "15:30" },
  { startTime: "15:30", endTime: "16:00" },
];

/** Janela que o back-end mantém gerada e aceita consultar: hoje + 30 dias. */
export const JANELA_AGENDA_DIAS = 30;

export const intervaloParaValor = ({ startTime, endTime }: Intervalo): string => `${startTime}-${endTime}`;

export const intervaloParaRotulo = ({ startTime, endTime }: Intervalo): string => `${startTime} – ${endTime}`;

export function valorParaIntervalo(valor: string): Intervalo | undefined {
  return INTERVALOS_ATENDIMENTO.find((i) => intervaloParaValor(i) === valor);
}
