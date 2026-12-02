import type { ReactNode } from "react";
import { Pressable, Text, View } from "react-native";
import { AssistantIcon } from "@/components/icons";
import { cn } from "@/lib/cn";

/*
 * Peças do chat (handoff §06; protótipo): avatar do assistente 28px (radius 8, azul, ícone amarelo 16px) ao
 * lado da bolha cinza #F4F4F6; bolha do usuário azul suave à direita. Bolhas: radius 8, padding 14/16, 14px.
 * Os prefixos "Assistente:"/"Você:" existem só para leitores de tela (via accessibilityLabel).
 */
const BRAND_YELLOW = "#fcfc30";

export function AssistantAvatar() {
  return (
    <View
      accessibilityElementsHidden
      className="size-7 items-center justify-center rounded-md bg-brand-blue"
    >
      <AssistantIcon variant="compact" color={BRAND_YELLOW} />
    </View>
  );
}

const bubble = "rounded-md px-4 py-3.5";

/** Mensagem do assistente (avatar + bolha). `wide`: largura máxima de 85% em vez de 80%. */
export function AssistantMessage({ children, wide = false }: { children: string; wide?: boolean }) {
  return (
    <View className={cn("flex-row gap-2.5 self-start", wide ? "max-w-[85%]" : "max-w-[80%]")}>
      <AssistantAvatar />
      <View className={cn(bubble, "shrink bg-background")}>
        <Text accessibilityLabel={`Assistente: ${children}`} className="text-body text-ink">
          {children}
        </Text>
      </View>
    </View>
  );
}

export function UserMessage({ children }: { children: string }) {
  return (
    <View className={cn(bubble, "max-w-[70%] self-end bg-blue-soft")}>
      <Text accessibilityLabel={`Você: ${children}`} className="text-body text-ink">
        {children}
      </Text>
    </View>
  );
}

/** Chip de horário do chat: 9/16, radius 4, 13/600; selecionado = azul/branco, senão branco com texto azul. */
export function SlotChip({
  children,
  selected,
  onPress,
}: {
  children: string;
  selected?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={selected === undefined ? undefined : { selected }}
      onPress={onPress}
      className={cn(
        "min-h-11 justify-center rounded-sm border px-4 py-[9px]",
        selected ? "border-brand-blue bg-brand-blue" : "border-border bg-surface",
      )}
    >
      <Text className={cn("text-body-sm font-semibold", selected ? "text-surface" : "text-brand-blue")}>
        {children}
      </Text>
    </Pressable>
  );
}

/** Agrupador simples com rótulo de dia (HOJE / AMANHÃ). */
export function SlotGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View accessibilityLabel={label} className="mb-3.5">
      <Text className="mb-2 text-label font-bold tracking-[0.4px] text-ink-secondary">{label}</Text>
      <View className="flex-row flex-wrap gap-2.5">{children}</View>
    </View>
  );
}
