import { router } from "expo-router";
import { Pressable, Text } from "react-native";

/**
 * "← Voltar" do design (13px/600 azul), com alvo de toque de 44px.
 * No app usa a pilha de navegação (`router.back()`) quando há para onde voltar; `href` é o destino
 * de origem, usado quando a tela foi aberta direto (deep link) e não há histórico.
 */
export function BackLink({ href, children = "Voltar" }: { href: string; children?: string }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={children}
      onPress={() => (router.canGoBack() ? router.back() : router.replace(href as never))}
      className="min-h-11 flex-row items-center gap-1"
    >
      <Text className="text-body-sm font-semibold text-brand-blue">← {children}</Text>
    </Pressable>
  );
}
