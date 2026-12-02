/*
 * Único ponto do front que fala HTTP. Responsabilidades: montar a URL, injetar o Bearer, serializar JSON e
 * traduzir QUALQUER falha num `AppError` com `code` (os componentes só leem `getUserMessage`).
 *
 * No React Native este arquivo vale como está: `fetch` e `AbortController` existem no runtime do Expo.
 * Só `API_BASE_URL` muda (o celular não alcança `localhost` da máquina de desenvolvimento).
 */
import { AppError, type AppErrorCode, type AppErrorData } from "@/lib/errors";
import { API_BASE_URL } from "./config";
import { readToken } from "./token-store";

/** O plano gratuito do Render hiberna: a primeira chamada depois da inatividade pode levar ~50s. */
const TIMEOUT_MS = 60_000;

export type RequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  /** Corpo JSON. Omitido em GET. */
  body?: unknown;
  /** Query string. Chaves com `undefined` ou `null` são descartadas. */
  query?: Record<string, string | number | boolean | undefined | null>;
  /** `false` em login: a chamada não leva token. Padrão: leva, se houver. */
  authenticated?: boolean;
  /** Tradução de status HTTP para código de domínio, por endpoint. Tem prioridade sobre o padrão. */
  errorMap?: Partial<Record<number, AppErrorCode>>;
};

function buildUrl(path: string, query: RequestOptions["query"]): string {
  if (!API_BASE_URL) {
    throw new AppError("SERVICE_UNAVAILABLE", "NEXT_PUBLIC_API_URL não configurada.");
  }
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null) search.set(key, String(value));
  }
  const qs = search.toString();
  return `${API_BASE_URL}${path}${qs ? `?${qs}` : ""}`;
}

const DEFAULT_ERRORS: Partial<Record<number, AppErrorCode>> = {
  401: "UNAUTHORIZED",
  403: "UNAUTHORIZED",
  404: "NOT_FOUND",
  409: "SLOT_UNAVAILABLE",
  422: "UNKNOWN", // validação: o front já valida com Zod, então aqui é bug nosso
  500: "UNKNOWN",
  502: "SERVICE_UNAVAILABLE",
  503: "SERVICE_UNAVAILABLE",
  504: "SERVICE_UNAVAILABLE",
};

/**
 * `{"detail": "..."}` ou `{"detail": [{...}]}` do FastAPI. O texto é só para log/`message` — nunca
 * exibido cru.
 */
async function readDetail(response: Response): Promise<string | undefined> {
  try {
    const payload: unknown = await response.json();
    const detail = (payload as { detail?: unknown })?.detail;
    if (typeof detail === "string") return detail;
    if (Array.isArray(detail)) return JSON.stringify(detail);
    return undefined;
  } catch {
    return undefined;
  }
}

/*
 * A API não tem código de erro no corpo: o conflito de "15 dias entre sessões" chega como 409 com uma
 * frase, igual ao conflito de vaga ocupada. Para a tela poder dizer QUANDO a pessoa pode voltar, a
 * frase é reconhecida aqui e vira `MIN_INTERVAL` com a data — nada é alterado no back-end.
 *
 * Formatos que o back-end produz (RPC do Postgres e serviço Python), todos terminando na data
 * liberada:
 *   "Ja existe sessao valida em A. Escolha data ate B ou a partir de C."
 *   "Já existe sessão válida em intervalo inferior a 15 dias. Escolha uma data até B ou a partir de C."
 *   "Novo agendamento permitido somente a partir de C."
 */
const INTERVALO_MINIMO = /intervalo|sess(a|ã)o v(a|á)lida|permitido somente a partir/i;

function intervaloMinimo(detail: string | undefined): AppErrorData | undefined {
  if (!detail || !INTERVALO_MINIMO.test(detail)) return undefined;
  const datas = detail.match(/\d{4}-\d{2}-\d{2}/g);
  if (!datas || datas.length === 0) return undefined;
  // A última data da frase é sempre a primeira permitida; a primeira, quando há mais de uma, é a
  // sessão que bloqueia.
  return {
    sessionDate: datas.length > 1 ? datas[0] : undefined,
    nextAllowedDate: datas[datas.length - 1],
  };
}

export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, query, authenticated = true, errorMap } = options;

  const headers: Record<string, string> = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (authenticated) {
    const token = readToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

  let response: Response;
  try {
    response = await fetch(buildUrl(path, query), {
      method,
      headers,
      signal: controller.signal,
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
  } catch (error) {
    // Rede fora, DNS, CORS, timeout: para o usuário é indisponibilidade.
    if (error instanceof AppError) throw error;
    throw new AppError("SERVICE_UNAVAILABLE", error instanceof Error ? error.message : undefined);
  } finally {
    clearTimeout(timeout);
  }

  if (!response.ok) {
    const detail = await readDetail(response);
    const dadosIntervalo = response.status === 409 ? intervaloMinimo(detail) : undefined;
    const code = dadosIntervalo
      ? "MIN_INTERVAL"
      : (errorMap?.[response.status] ?? DEFAULT_ERRORS[response.status] ?? "UNKNOWN");
    throw new AppError(code, detail, dadosIntervalo);
  }

  if (response.status === 204) return undefined as T;

  try {
    return (await response.json()) as T;
  } catch {
    throw new AppError("UNKNOWN", "Resposta da API não é JSON.");
  }
}

/** GET que trata 404 como ausência, não como erro (telas de "próximo agendamento", `getSlot`…). */
export async function requestOrNull<T>(path: string, options: RequestOptions = {}): Promise<T | null> {
  try {
    return await request<T>(path, options);
  } catch (error) {
    if (error instanceof AppError && error.code === "NOT_FOUND") return null;
    throw error;
  }
}
