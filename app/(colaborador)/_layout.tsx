import { Slot } from "expo-router";
import { View } from "react-native";
import { ColaboradorHeader } from "@/components/layout";

/** Moldura do colaborador: header próprio + conteúdo. Equivale ao `(colaborador)/layout.tsx` da web. */
export default function ColaboradorLayout() {
  return (
    <View className="flex-1 bg-background">
      <ColaboradorHeader />
      <Slot />
    </View>
  );
}
