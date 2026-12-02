import { useCallback } from "react";
import { router } from "expo-router";
import { authService } from "../services";
import { COLABORADOR_LOGIN } from "../routing";

/**
 * Sair: limpa token e sessão e volta para a tela de login (onde ficam os dois botões de
 * demonstração, "ENTRAR COMO COLABORADOR" e "ENTRAR COMO ADMINISTRADOR").
 *
 * Vai sempre para `/login`, inclusive saindo do admin: é a tela que oferece a escolha dos dois
 * perfis. O `replace` evita que o botão "voltar" reentre na área autenticada.
 */
export function useSignOut() {
  return useCallback(async () => {
    await authService.signOut();
    router.replace(COLABORADOR_LOGIN as never);
  }, []);
}
