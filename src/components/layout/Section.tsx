import type { ReactNode } from "react";
import { ScrollView, View } from "react-native";
import { cn } from "@/lib/cn";
import { Container } from "./Container";

/*
 * Seção de conteúdo. Padding vertical do protótipo: default 32/48; spacious 40/64 (Home);
 * confirm 56/64 (Confirmação). O padding horizontal de 24px vem do Container.
 *
 * Diferença em relação à web: aqui a seção rola. No celular todas as telas do design passam da altura
 * da tela, então a rolagem é do conteúdo, não da janela.
 */
const paddings = { default: "pt-8 pb-12", spacious: "pt-10 pb-16", confirm: "pt-14 pb-16" } as const;

type SectionProps = {
  children: ReactNode;
  width?: "page" | "lg" | "md" | "sm";
  padding?: "default" | "spacious" | "confirm";
  className?: string;
  /** `false` quando a tela já controla a própria rolagem (chat). */
  scroll?: boolean;
};

export function Section({ children, width = "page", padding = "default", className, scroll = true }: SectionProps) {
  const content = (
    <View className={cn(paddings[padding], className)}>
      <Container width={width}>{children}</Container>
    </View>
  );

  if (!scroll) return <View className="flex-1">{content}</View>;

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerClassName="grow"
      keyboardShouldPersistTaps="handled"
    >
      {content}
    </ScrollView>
  );
}
