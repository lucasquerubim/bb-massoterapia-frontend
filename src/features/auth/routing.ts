import type { Role } from "./types";

/*
 * Regras de redirecionamento por perfil — função PURA, a MESMA da versão web (lá o adaptador era
 * `src/proxy.ts`, do lado do servidor; aqui é `app/_layout.tsx`).
 *
 * Isto é navegação, não autorização: quem autoriza é o back-end, a cada chamada, pelo JWT.
 * Padrão negado: qualquer rota fora das públicas é do colaborador; `/admin/**` é do admin.
 * Retorna o destino do redirecionamento, ou `null` para deixar passar.
 */
export const COLABORADOR_HOME = "/";
export const ADMIN_HOME = "/admin/agenda";
export const COLABORADOR_LOGIN = "/login";
export const ADMIN_LOGIN = "/admin/login";

export function homeFor(role: Role): string {
  return role === "admin" ? ADMIN_HOME : COLABORADOR_HOME;
}

const isAdminArea = (p: string) => p === "/admin" || p.startsWith("/admin/");
const isDev = (p: string) => p === "/dev" || p.startsWith("/dev/");

export function resolveRedirect(pathname: string, role: Role | null): string | null {
  // Telas de referência de desenvolvimento (já retornam 404 em produção).
  if (isDev(pathname)) return null;

  // Telas de login: com sessão, vai para a home do perfil.
  if (pathname === COLABORADOR_LOGIN || pathname === ADMIN_LOGIN) return role ? homeFor(role) : null;

  if (isAdminArea(pathname)) {
    if (role === "admin") return pathname === "/admin" ? ADMIN_HOME : null;
    return role === "colaborador" ? COLABORADOR_HOME : ADMIN_LOGIN;
  }

  // Área do colaborador.
  if (role === "colaborador") return null;
  return role === "admin" ? ADMIN_HOME : COLABORADOR_LOGIN;
}

export function parseRole(value: string | undefined | null): Role | null {
  return value === "colaborador" || value === "admin" ? value : null;
}
