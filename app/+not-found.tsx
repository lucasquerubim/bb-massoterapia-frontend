import { Stack } from "expo-router";
import { Text, View } from "react-native";
import { NotFoundState } from "@/components/layout";

/** Rota desconhecida: sem tela no design (A DEFINIR). Mensagem neutra + volta ao início. */
export default function NotFoundRoute() {
  return (
    <>
      <Stack.Screen options={{ title: "Não encontrado" }} />
      <View className="flex-1 justify-center bg-background">
        <Text accessibilityRole="header" className="mb-2 px-6 text-center font-display text-h2 font-semibold text-ink">
          Página não encontrada
        </Text>
        <Text className="mb-6 px-6 text-center text-body text-ink-secondary">
          O endereço acessado não existe ou foi movido.
        </Text>
        <NotFoundState />
      </View>
    </>
  );
}
