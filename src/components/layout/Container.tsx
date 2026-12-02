import { View, type ViewProps } from "react-native";
import { cn } from "@/lib/cn";

/**
 * Container de conteúdo. Na web controlava largura máxima (1120/760/700/600) para desktop; no celular a
 * largura é sempre a da tela, então restam o padding horizontal de 24px do design e a largura máxima,
 * que só tem efeito em tablet.
 */
type ContainerProps = ViewProps & { width?: "page" | "lg" | "md" | "sm"; className?: string };

const widths = { page: "max-w-[1120px]", lg: "max-w-[760px]", md: "max-w-[700px]", sm: "max-w-[600px]" } as const;

export function Container({ width = "page", className, ...rest }: ContainerProps) {
  return <View className={cn("w-full self-center px-6", widths[width], className)} {...rest} />;
}
