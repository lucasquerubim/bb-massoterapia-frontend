import { LOGIN_EMAIL_DOMAIN } from "@/lib/api/config";
import { request, requestOrNull } from "@/lib/api/client";
import { clearToken, writeToken } from "@/lib/api/token-store";
import type { ColaboradorDTO, TokenResponseDTO, UsuarioAutenticadoDTO } from "@/lib/api/dto";
import { resetCurrentUserCache } from "@/lib/api/me";
import { resetPessoasCache } from "@/lib/api/pessoas";
import { AppError } from "@/lib/errors";
import type { Credentials, Role, Session } from "../types";
import type { AuthService } from "./auth-service";
import { getStoredSession, setStoredSession, subscribeToSession } from "./session-store";

/*
 * Autenticação real (JWT). Mesma lógica da versão web, menos o cookie: no app a sessão vive em memória
 * (`session-store`) e o token no Secure Store.
 *
 * DIVERGÊNCIA DE CONTRATO (registrada): o design pede login por MATRÍCULA e `POST /auth/login` exige
 * `email`. Resolvido em `identifierToEmail` — ponto único a apagar quando o back-end aceitar `matricula`.
 */

/** "Julia Santos" → "JS"; "Julia" → "JU". */
function toInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "??";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0]}${parts[parts.length - 1]![0]}`.toUpperCase();
}

function identifierToEmail(identifier: string): string {
  const value = identifier.trim().toLowerCase();
  if (value.includes("@")) return value;
  if (LOGIN_EMAIL_DOMAIN) return `${value}@${LOGIN_EMAIL_DOMAIN}`;
  throw new AppError("INVALID_CREDENTIALS", "Login por matrícula exige loginEmailDomain no app.json.");
}

/**
 * Perfil do token. O back-end só emite `colaborador` e `admin` desde a migration
 * 006_remover_terceirizada, e `get_current_user` recusa qualquer outro valor — mas o app não
 * confia nisso: valor inesperado é sessão inválida, não uma tela em branco.
 */
function toRole(role: UsuarioAutenticadoDTO["role"]): Role {
  if (role === "colaborador" || role === "admin") return role;
  throw new AppError("UNAUTHORIZED", "Perfil sem acesso a este aplicativo.");
}

/** Nome exibido no header. Colaborador: nome do cadastro; admin: parte local do e-mail. */
async function resolveName(user: UsuarioAutenticadoDTO): Promise<string> {
  if (user.colaborador_id) {
    const colaborador = await requestOrNull<ColaboradorDTO>(`/colaboradores/${user.colaborador_id}`);
    if (colaborador?.nome) return colaborador.nome;
  }
  return user.email.split("@")[0] ?? user.email;
}

/** Monta a sessão a partir do token já guardado. Usado no login e na retomada do app. */
export async function loadSession(expected?: Role): Promise<Session> {
  const user = await request<UsuarioAutenticadoDTO>("/auth/me");
  const role = toRole(user.role);
  if (expected && role !== expected) {
    throw new AppError("UNAUTHORIZED", `Conta de perfil "${role}" não entra pela tela de "${expected}".`);
  }
  const name = await resolveName(user);
  return { role, name, initials: toInitials(name) };
}

export const apiAuthService: AuthService = {
  async signIn(role: Role, credentials?: Credentials): Promise<Session> {
    if (!credentials) throw new AppError("INVALID_CREDENTIALS", "Credenciais obrigatórias.");

    const { access_token } = await request<TokenResponseDTO>("/auth/login", {
      method: "POST",
      authenticated: false,
      body: { email: identifierToEmail(credentials.matricula), senha: credentials.senha },
      // No login, 401 é credencial errada — não "sessão expirada".
      errorMap: { 401: "INVALID_CREDENTIALS", 403: "INVALID_CREDENTIALS" },
    });
    writeToken(access_token);
    resetCurrentUserCache();
    resetPessoasCache();

    let session: Session;
    try {
      session = await loadSession(role);
    } catch (error) {
      clearToken();
      throw error;
    }

    setStoredSession(session);
    return session;
  },

  async signOut() {
    clearToken();
    resetCurrentUserCache();
    resetPessoasCache();
    setStoredSession(null);
  },

  getSession: getStoredSession,
  subscribe: subscribeToSession,
};
