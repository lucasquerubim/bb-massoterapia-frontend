import { View } from "react-native";

/** Faixa amarela de 6px no topo do header e das telas de login (DD-001). */
export function YellowStrip() {
  return <View accessibilityElementsHidden className="h-1.5 bg-brand-yellow" />;
}
