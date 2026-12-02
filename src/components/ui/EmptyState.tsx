import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { cn } from "@/lib/cn";

/** Estado vazio do design (Histórico): círculo azul suave 48px, título 16/600, texto 14 secundário. */
type EmptyStateProps = { title: string; description: string; action?: ReactNode; className?: string };

export function EmptyState({ title, description, action, className }: EmptyStateProps) {
  return (
    <View className={cn("items-center rounded-md border border-border bg-surface px-8 py-14", className)}>
      <View accessibilityElementsHidden className="mb-[18px] size-12 rounded-full bg-blue-soft" />
      <Text accessibilityRole="header" className="mb-2 text-center text-[16px] font-semibold text-ink">
        {title}
      </Text>
      <Text className={cn("text-center text-body text-ink-secondary", action ? "mb-6" : undefined)}>
        {description}
      </Text>
      {action}
    </View>
  );
}
