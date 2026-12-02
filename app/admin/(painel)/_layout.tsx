import { Slot } from "expo-router";
import { View } from "react-native";
import { AdminHeader } from "@/components/layout";

/** Moldura do painel administrativo: header com badge ADMIN + conteúdo. */
export default function PainelLayout() {
  return (
    <View className="flex-1 bg-background">
      <AdminHeader />
      <Slot />
    </View>
  );
}
