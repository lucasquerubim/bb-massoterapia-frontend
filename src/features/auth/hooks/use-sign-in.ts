import { useCallback } from "react";
import { authService } from "../services";
import type { Credentials, Role } from "../types";

/** Entrar como `role` (UI → hook → service → mock). O adapter real (JWT) substitui só o service. */
export function useSignIn(role: Role) {
  return useCallback((credentials: Credentials) => authService.signIn(role, credentials), [role]);
}
