export type Role = "colaborador" | "admin";

export type Session = {
  role: Role;
  name: string;
  /** Iniciais exibidas no avatar do header (ex.: "JS"). */
  initials: string;
};

/** Credenciais do formulário de login (Sprint 3). O mock não as valida. */
export type Credentials = { matricula: string; senha: string };
