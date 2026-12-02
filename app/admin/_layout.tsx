import { Stack } from "expo-router";

/** Só empilha: a moldura do painel está em `(painel)/_layout.tsx`; `login` não tem header. */
export default function AdminLayout() {
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: "#f4f4f6" } }} />;
}
