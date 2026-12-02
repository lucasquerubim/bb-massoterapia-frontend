import { Text, View } from "react-native";
import { cn } from "@/lib/cn";

/**
 * Stepper do Agendamento (indicativo, não navegável — handoff §02). `current` é 1-based;
 * etapas anteriores ficam preenchidas (azul), as demais em azul suave.
 */
type StepperProps = { steps: string[]; current: number; label?: string };

export function Stepper({ steps, current, label = "Etapas do agendamento" }: StepperProps) {
  return (
    <View accessibilityLabel={label} className="flex-row flex-wrap gap-4">
      {steps.map((step, i) => {
        const n = i + 1;
        const done = n < current;
        return (
          <View
            key={step}
            accessibilityLabel={`${step}${done ? " (concluída)" : ""}`}
            className="flex-row items-center gap-2"
          >
            <View
              className={cn(
                "size-[22px] items-center justify-center rounded-full",
                done ? "bg-brand-blue" : "bg-blue-soft",
              )}
            >
              <Text className={cn("text-[11px] font-bold", done ? "text-surface" : "text-brand-blue")}>{n}</Text>
            </View>
            <Text className={cn("text-body-sm font-semibold", done ? "text-ink" : "text-ink-secondary")}>{step}</Text>
          </View>
        );
      })}
    </View>
  );
}
