import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack, usePathname, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { loadSession, resolveRedirect, setStoredSession, useSession } from "@/features/auth";
import { hydrateToken } from "@/lib/api/token-store";
import "../global.css";

/*
 * Raiz do app. Faz três coisas, na ordem:
 *  1. retoma a sessão: lê o token do Secure Store e, se existir, revalida em `/auth/me` (o JWT expira em
 *     60 min, então um token guardado não é garantia de sessão);
 *  2. instala o QueryClient (mesmas opções da web);
 *  3. guarda as rotas por perfil, com a MESMA função pura da web (`resolveRedirect`) — na web ela rodava
 *     no `proxy.ts`, do lado do servidor; aqui roda aqui, porque não existe servidor no caminho.
 */

function useRouteGuard(ready: boolean) {
  const session = useSession();
  const pathname = usePathname();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (!ready) return;
    // Os grupos do Expo Router — (colaborador), (painel) — não aparecem na URL, então `pathname`
    // já é o mesmo caminho que a web usava ("/", "/admin/agenda"…).
    const destino = resolveRedirect(pathname, session?.role ?? null);
    if (destino && destino !== pathname) router.replace(destino as never);
  }, [ready, pathname, segments, session?.role, router]);
}

function RootNavigator({ ready }: { ready: boolean }) {
  useRouteGuard(ready);

  if (!ready) {
    // Retomando a sessão: indicador neutro em vez de piscar a tela de login para quem já está logado.
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator color="#465fff" />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: "#f4f4f6" } }}>
      <Stack.Screen name="(colaborador)" />
      <Stack.Screen name="login" />
      <Stack.Screen name="admin" />
    </Stack>
  );
}

export default function RootLayout() {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: { queries: { staleTime: 30_000, retry: 1, refetchOnWindowFocus: false } },
      }),
  );
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      const token = await hydrateToken();
      if (token) {
        try {
          setStoredSession(await loadSession());
        } catch {
          // Token expirado, revogado ou API fora: segue sem sessão e o guarda manda para o login.
          setStoredSession(null);
        }
      }
      setReady(true);
    })().catch(() => setReady(true));
  }, []);

  return (
    <QueryClientProvider client={client}>
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <RootNavigator ready={ready} />
      </SafeAreaProvider>
    </QueryClientProvider>
  );
}
