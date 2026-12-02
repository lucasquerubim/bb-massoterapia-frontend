/*
 * Erros de domínio e mensagens ao usuário. Nenhum componente mostra texto cru de exceção:
 * tudo passa por `getUserMessage` (convenções do projeto; docs/frontend-spec.md §12).
 * Os adapters (mock hoje, API depois) traduzem qualquer falha para um `AppError` com `code`.
 *
 * Apenas códigos necessários ao design atual. Regras de negócio sem texto no design (ex.: intervalo de 15 dias)
 * entram aqui quando forem definidas — A VALIDAR com o back-end.
 */
export type AppErrorCode =
  | "SLOT_UNAVAILABLE" // 409 horário ocupado — caso normal, não erro técnico
  | "NOT_FOUND" // 404 dado desatualizado
  | "SERVICE_UNAVAILABLE" // 503 infra indisponível
  | "MIN_INTERVAL" // 409 regra de 15 dias entre sessões do mesmo colaborador
  | "INVALID_CREDENTIALS" // 401 no login: matrícula/senha não conferem
  | "UNAUTHORIZED" // 401/403 fora do login: sessão expirada ou perfil sem acesso
  | "NOT_SUPPORTED" // ação sem endpoint no back-end (ver docs/INTEGRACAO.md)
  | "SLOT_CONFLICT" // 409 ao cadastrar horário: já existe ou está fora do calendário
  | "UNKNOWN";

/** Dados que acompanham alguns erros (hoje só a regra de intervalo). Datas em "YYYY-MM-DD". */
export type AppErrorData = { sessionDate?: string; nextAllowedDate?: string };

export class AppError extends Error {
  readonly code: AppErrorCode;
  readonly data?: AppErrorData;
  constructor(code: AppErrorCode, message?: string, data?: AppErrorData) {
    super(message ?? code);
    this.name = "AppError";
    this.code = code;
    this.data = data;
  }
}

const messages: Record<AppErrorCode, string> = {
  // Textos da tela "Estados" do design.
  SLOT_UNAVAILABLE: "O horário escolhido não está mais disponível. Veja alternativas.",
  SERVICE_UNAVAILABLE: "Não foi possível concluir o agendamento. Tente novamente.",
  UNKNOWN: "Não foi possível concluir o agendamento. Tente novamente.",
  // A VALIDAR: texto não definido no design; neutro.
  NOT_FOUND: "Esta informação não está mais disponível. Atualize a página e tente novamente.",
  INVALID_CREDENTIALS: "Matrícula ou senha incorretos.",
  UNAUTHORIZED: "Sua sessão expirou. Entre novamente.",
  NOT_SUPPORTED: "Esta ação ainda não está disponível.",
  SLOT_CONFLICT: "Este intervalo já está cadastrado ou está fora do calendário de atendimento.",
  MIN_INTERVAL: "Só é possível agendar uma nova sessão 15 dias depois da anterior.",
};

export function toAppError(error: unknown): AppError {
  return error instanceof AppError ? error : new AppError("UNKNOWN");
}

export function getUserMessage(error: unknown): string {
  const app = toAppError(error);
  // A regra de intervalo tem data: a mensagem genérica não diz quando a pessoa pode voltar.
  if (app.code === "MIN_INTERVAL" && app.data?.nextAllowedDate) {
    return `Você já tem uma sessão agendada. O próximo agendamento só é permitido a partir de ${formatarDiaMes(
      app.data.nextAllowedDate,
    )}.`;
  }
  return messages[app.code];
}

/** "2026-11-13" → "13/11/2026". Local, para não criar dependência de `lib/dates` aqui. */
function formatarDiaMes(iso: string): string {
  const [ano, mes, dia] = iso.split("-");
  return dia && mes && ano ? `${dia}/${mes}/${ano}` : iso;
}
