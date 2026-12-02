/*
 * Guarda do token JWT no aparelho. O token fica no Keychain (iOS) / Keystore (Android) via
 * `expo-secure-store`, nunca em AsyncStorage — é credencial.
 *
 * A API do Secure Store é assíncrona e o cliente HTTP precisa do token de forma SÍNCRONA (ele monta o
 * header no meio de uma chamada). Resolução: `hydrateToken()` carrega uma vez na abertura do app e o valor
 * fica em memória; as escritas vão para o Secure Store em segundo plano. Mesmo contrato da versão web.
 */
import * as SecureStore from "expo-secure-store";

export type TokenStore = {
  read(): string | null;
  write(token: string): void;
  clear(): void;
};

const STORAGE_KEY = "ecofit_token";

let memoria: string | null = null;

const secureTokenStore: TokenStore = {
  read() {
    return memoria;
  },
  write(token) {
    memoria = token;
    void SecureStore.setItemAsync(STORAGE_KEY, token).catch(() => {
      /* aparelho sem cofre disponível: a sessão vale enquanto o app estiver aberto */
    });
  },
  clear() {
    memoria = null;
    void SecureStore.deleteItemAsync(STORAGE_KEY).catch(() => {
      /* nada a limpar */
    });
  },
};

let active: TokenStore = secureTokenStore;

/** Lê o token guardado no aparelho para a memória. Chamado uma vez, na inicialização do app. */
export async function hydrateToken(): Promise<string | null> {
  try {
    memoria = await SecureStore.getItemAsync(STORAGE_KEY);
  } catch {
    memoria = null;
  }
  return memoria;
}

/** Troca a implementação (testes). */
export const setTokenStore = (store: TokenStore): void => {
  active = store;
};
export const resetTokenStore = (): void => {
  active = secureTokenStore;
};

export const readToken = (): string | null => active.read();
export const writeToken = (token: string): void => active.write(token);
export const clearToken = (): void => active.clear();
