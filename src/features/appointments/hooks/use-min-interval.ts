import { useMemo } from "react";
import { addDays, now, toISODate } from "@/lib/clock";
import { useHistory } from "./use-history";
import { isActiveAppointment } from "../types";

/** Dias que o back-end exige entre duas sessões do mesmo colaborador (regra do Postgres). */
export const MIN_INTERVAL_DAYS = 15;

export type MinIntervalInfo = {
  /** Sessão que trava novos agendamentos ("YYYY-MM-DD"), se houver. */
  blockingDate?: string;
  /** Primeira data que o back-end aceita ("YYYY-MM-DD"). */
  nextAllowedDate?: string;
  /** Já é possível agendar hoje. */
  free: boolean;
};

/*
 * A regra de 15 dias é do back-end — aqui ela é apenas ANTECIPADA, para a pessoa não escolher data,
 * horário e só então levar um 409. A última palavra continua sendo do POST /agendamentos, que
 * devolve a mesma data no detalhe do conflito.
 *
 * Conta a partir da sessão válida mais recente (AGENDADO/CONFIRMADO/REALIZADA); canceladas não
 * contam, igual ao `status in ('AGENDADO','CONCLUIDO')` da RPC.
 */
export function useMinInterval(): MinIntervalInfo & { isLoading: boolean } {
  const history = useHistory();

  const info = useMemo<MinIntervalInfo>(() => {
    // "REALIZADA" é o CONCLUIDO do back-end; cancelada não conta, como na RPC.
    const validas = (history.data ?? []).filter(
      (a) => isActiveAppointment(a) || a.status === "REALIZADA",
    );
    if (validas.length === 0) return { free: true };

    const maisRecente = validas.reduce((a, b) => (a.date > b.date ? a : b));
    const proxima = toISODate(addDays(parse(maisRecente.date), MIN_INTERVAL_DAYS));
    return {
      blockingDate: maisRecente.date,
      nextAllowedDate: proxima,
      free: proxima <= toISODate(now()),
    };
  }, [history.data]);

  return { ...info, isLoading: history.isLoading };
}

function parse(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
}
