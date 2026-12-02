/*
 * Configuração da camada de API no React Native. Mesmo contrato do arquivo de mesmo nome na web;
 * só a origem dos valores muda: `expo-constants` (campo `extra` do app.json) em vez de `process.env`.
 *
 * O app mobile fala SEMPRE com a API real — não existe camada de mock aqui.
 */
import Constants from "expo-constants";

type Extra = {
  apiUrl?: string;
  apiDocsUrl?: string;
  loginEmailDomain?: string;
  demoColaborador?: string;
  demoAdmin?: string;
  demoSenha?: string;
};

const extra: Extra = (Constants.expoConfig?.extra ?? {}) as Extra;

/**
 * Base da API, sem barra no fim.
 *
 * Ordem: `EXPO_PUBLIC_API_URL` (arquivo `.env`) vence `extra.apiUrl` do `app.json`. O padrão do
 * `app.json` é a API publicada (https://bb-massoterapia-ai.onrender.com), para que um build sem
 * `.env` já aponte para produção; o `.env` é o que redireciona para um back-end local.
 *
 * ATENÇÃO: `localhost` dentro do app é o próprio aparelho, não o seu computador. Para rodar contra o
 * back-end local, use `http://<IPv4 da sua máquina>:8000` (ver README). O emulador Android alcança a
 * máquina em `http://10.0.2.2:8000`.
 */
export const API_BASE_URL: string = (
  process.env.EXPO_PUBLIC_API_URL ?? extra.apiUrl ?? ""
).replace(/\/+$/, "");

/**
 * Domínio usado para montar o e-mail de login a partir da matrícula, enquanto o back-end não aceitar
 * matrícula em `POST /auth/login`. Vazio = o campo do login é tratado como e-mail.
 */
export const LOGIN_EMAIL_DOMAIN: string = (
  process.env.EXPO_PUBLIC_LOGIN_EMAIL_DOMAIN ?? extra.loginEmailDomain ?? ""
).trim();

/**
 * Documentação interativa da API (Swagger UI do FastAPI) correspondente a `API_BASE_URL`.
 * Serve para conferir o contrato de um endpoint sem sair do projeto; o app não a consome em runtime.
 * Quando `API_BASE_URL` é local, o endereço é derivado dela — o FastAPI serve `/docs` em qualquer host.
 */
export const API_DOCS_URL: string =
  process.env.EXPO_PUBLIC_API_DOCS_URL ??
  (API_BASE_URL ? `${API_BASE_URL}/docs` : (extra.apiDocsUrl ?? ""));

/*
 * Credenciais dos botões "ENTRAR COMO ..." da tela de login (atalho de apresentação).
 *
 * Ficam aqui, e não no componente, porque dependem de PARA QUAL back-end o app aponta: as contas da
 * API publicada não são as mesmas de um banco local. Trocar de alvo é editar o `.env`, sem tocar em
 * código. Vazio desliga os dois botões, e o login por matrícula/senha continua funcionando.
 *
 * Isto deixa senha em configuração: serve para demonstração, não para produção.
 */
export const DEMO_LOGIN = {
  colaborador: process.env.EXPO_PUBLIC_DEMO_COLABORADOR ?? extra.demoColaborador ?? "",
  admin: process.env.EXPO_PUBLIC_DEMO_ADMIN ?? extra.demoAdmin ?? "",
  senha: process.env.EXPO_PUBLIC_DEMO_SENHA ?? extra.demoSenha ?? "",
};

/** Um botão de demonstração só aparece se o perfil dele tiver usuário e senha configurados. */
export const demoDisponivel = (perfil: "colaborador" | "admin"): boolean =>
  Boolean(DEMO_LOGIN[perfil]) && Boolean(DEMO_LOGIN.senha);
