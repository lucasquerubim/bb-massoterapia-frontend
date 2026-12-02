import { View } from "react-native";
import { cn } from "@/lib/cn";

/** Barra de loading do design: altura 14px, radius 4px, fundo #F4F4F6. Largura via `className`. */
export function Skeleton({ className }: { className?: string }) {
  return <View accessibilityElementsHidden className={cn("h-3.5 rounded-sm bg-background", className)} />;
}

/** Três barras como no design (70% / 90% / 50%), anunciadas como "carregando". */
export function SkeletonLines({ label = "Carregando" }: { label?: string }) {
  return (
    <View accessible accessibilityLabel={label} accessibilityRole="progressbar" className="gap-2.5">
      <Skeleton className="w-[70%]" />
      <Skeleton className="w-[90%]" />
      <Skeleton className="w-[50%]" />
    </View>
  );
}
