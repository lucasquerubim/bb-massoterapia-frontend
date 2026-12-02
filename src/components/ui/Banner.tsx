import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { cn } from "@/lib/cn";

/*
 * Estados do sistema (tela "Estados" do design): card branco com borda de estado, rótulo em caixa alta
 * 12px/700 e mensagem 14px. Conflito usa warning-*, erro usa error-*; sucesso mantém a borda padrão.
 */
type Variant = "success" | "conflict" | "error";

const styles: Record<Variant, { box: string; label: string; text: string }> = {
  success: { box: "border-border", label: "text-brand-blue", text: "SUCESSO" },
  conflict: { box: "border-warning-border", label: "text-warning-text", text: "CONFLITO" },
  error: { box: "border-error-border", label: "text-error-text", text: "ERRO" },
};

type BannerProps = { variant: Variant; children: ReactNode; action?: ReactNode; className?: string };

export function Banner({ variant, children, action, className }: BannerProps) {
  const s = styles[variant];
  return (
    <View
      // `alert` faz o leitor de tela anunciar na hora; sucesso é anúncio passivo.
      accessibilityLiveRegion={variant === "success" ? "polite" : "assertive"}
      className={cn("rounded-md border bg-surface p-6", s.box, className)}
    >
      <Text className={cn("mb-3.5 text-label font-bold tracking-[0.4px]", s.label)}>{s.text}</Text>
      {typeof children === "string" ? <Text className="text-body text-ink">{children}</Text> : children}
      {action ? <View className="mt-3 self-start">{action}</View> : null}
    </View>
  );
}
