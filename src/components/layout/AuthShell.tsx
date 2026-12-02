import type { ReactNode } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { YellowStrip } from "./YellowStrip";

/**
 * Moldura das telas de login: faixa amarela + conteúdo centralizado (padding 40/24). Sem header.
 * No celular acrescenta o recuo do teclado — com dois campos e um botão, o teclado cobriria o ENTRAR.
 */
export function AuthShell({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1 bg-background">
      <View style={{ paddingTop: insets.top }} className="bg-brand-yellow">
        <YellowStrip />
      </View>
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView
          className="flex-1"
          contentContainerClassName="grow justify-center px-6 py-10"
          keyboardShouldPersistTaps="handled"
        >
          <View className="w-full max-w-[420px] self-center">{children}</View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
