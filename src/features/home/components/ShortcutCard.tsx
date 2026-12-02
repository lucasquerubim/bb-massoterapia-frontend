import type { ReactNode } from "react";
import { Pressable, Text, View } from "react-native";

/**
 * Atalho da Home: card branco com borda, ícone 20px em container 40px (radius 10, azul suave),
 * título 15/600, apoio 13.
 */
type ShortcutCardProps = { onPress: () => void; icon: ReactNode; title: string; description: string };

export function ShortcutCard({ onPress, icon, title, description }: ShortcutCardProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${description}`}
      onPress={onPress}
      className="rounded-md border border-border bg-surface p-6"
    >
      <View className="mb-3.5 size-10 items-center justify-center rounded-[10px] bg-blue-soft">{icon}</View>
      <Text className="mb-1 text-h3 font-semibold text-ink">{title}</Text>
      <Text className="text-body-sm text-ink-secondary">{description}</Text>
    </Pressable>
  );
}
