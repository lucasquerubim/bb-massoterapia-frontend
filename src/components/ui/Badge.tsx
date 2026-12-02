import { Text, View } from "react-native";
import { cn } from "@/lib/cn";

/*
 * Badge: radius 4px, peso 700. `tonal` = azul suave + texto azul (estados com atividade);
 * `neutral` = fundo #F4F4F6 + texto secundário (livre/bloqueado). O texto sempre aparece (DD-007).
 * sm = 11px (status da agenda admin); md = 12px (histórico).
 */
type BadgeProps = {
  children: string;
  tone?: "tonal" | "neutral";
  size?: "sm" | "md";
  className?: string;
};

export function Badge({ children, tone = "tonal", size = "md", className }: BadgeProps) {
  return (
    <View
      className={cn(
        "self-start rounded-sm",
        size === "sm" ? "px-2.5 py-[5px]" : "px-3 py-1.5",
        tone === "tonal" ? "bg-blue-soft" : "bg-background",
        className,
      )}
    >
      <Text
        className={cn(
          "font-bold",
          size === "sm" ? "text-[11px] tracking-[0.4px]" : "text-label",
          tone === "tonal" ? "text-brand-blue" : "text-ink-secondary",
        )}
      >
        {children}
      </Text>
    </View>
  );
}
