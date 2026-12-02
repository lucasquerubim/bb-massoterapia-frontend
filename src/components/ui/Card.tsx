import { View, type ViewProps } from "react-native";
import { cn } from "@/lib/cn";

/** Card do design: branco, borda #E2E3E7, radius 8px, sem sombra (sombra só no login). */
type CardProps = ViewProps & { padding?: "none" | "md" | "lg"; className?: string };

const paddings = { none: "", md: "p-6", lg: "p-7" } as const;

export function Card({ padding = "md", className, ...rest }: CardProps) {
  return <View className={cn("rounded-md border border-border bg-surface", paddings[padding], className)} {...rest} />;
}
