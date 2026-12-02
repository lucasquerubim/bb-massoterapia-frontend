import { Text, View } from "react-native";
import type { AvailabilityDay } from "@/features/scheduling";
import { pluralize } from "@/lib/plural";

/**
 * Grade de disponibilidade (somente apresentação). Na web era `auto-fit minmax(120px,1fr)`; no RN é
 * `flex-wrap` com base de ~47% da linha, que em 375px dá duas colunas — o mesmo resultado do design.
 */
export function AvailabilityGrid({ days }: { days: AvailabilityDay[] }) {
  return (
    <View className="flex-row flex-wrap gap-3.5">
      {days.map((day) => (
        <View key={day.label} className="grow basis-[45%] items-center rounded-md border border-border p-4">
          <Text className="mb-1 text-label font-bold text-brand-blue">{day.label}</Text>
          <Text className="text-body-sm text-ink-secondary">
            {pluralize(day.count, "horário", "horários")}
          </Text>
        </View>
      ))}
    </View>
  );
}
