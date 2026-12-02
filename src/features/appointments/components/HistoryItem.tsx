import { Text, View } from "react-native";
import { Badge } from "@/components/ui";
import { formatDayMonth } from "@/lib/dates";
import { statusLabel } from "../status";
import type { Appointment } from "../types";

/**
 * Item do Histórico (handoff: data, hora, terapeuta, status). Card branco com borda, radius 8, padding 20/24;
 * à esquerda data·hora 15/600 e terapeuta 13 secundário; à direita o status como texto no Badge (nunca só cor).
 */
export function HistoryItem({ appointment }: { appointment: Appointment }) {
  return (
    <View className="flex-row items-center justify-between gap-3 rounded-md border border-border bg-surface px-6 py-5">
      <View className="min-w-0 shrink">
        <Text className="mb-1 text-h3 font-semibold text-ink">
          {formatDayMonth(appointment.date)} · {appointment.time}
        </Text>
        <Text className="text-body-sm text-ink-secondary">{appointment.therapistName}</Text>
      </View>
      <Badge>{statusLabel(appointment.status)}</Badge>
    </View>
  );
}
