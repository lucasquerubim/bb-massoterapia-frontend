import { View } from "react-native";
import { CheckIcon } from "@/components/icons";

/**
 * Ícone de sucesso do design: círculo 64px azul suave com check.
 * Na web o check era desenhado com bordas em CSS e rotação; no RN é o ícone SVG, mesma forma e cor.
 */
export function SuccessCheck() {
  return (
    <View
      accessibilityElementsHidden
      className="mb-6 size-16 items-center justify-center self-center rounded-full bg-blue-soft"
    >
      <CheckIcon size={30} color="#465fff" />
    </View>
  );
}
