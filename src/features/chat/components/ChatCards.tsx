import { Text, View } from "react-native";
import { Button } from "@/components/ui";
import type { ChatSlot } from "../types";
import { SlotChip } from "./ChatParts";

/** Rótulo do horário alternativo: "16:30" no mesmo dia; "10:30 (amanhã)" em outro dia (como no design). */
const altLabel = (alt: ChatSlot, current: ChatSlot) =>
  alt.dayLabel === current.dayLabel ? alt.time : `${alt.time} (${alt.dayLabel.toLowerCase()})`;

/** Conflito: card laranja (tokens warning) com título 14/600, texto 13 e chips alternativos brancos. */
export function ConflictCard({
  slot,
  alternatives,
  onPick,
}: {
  slot: ChatSlot;
  alternatives: ChatSlot[];
  onPick: (slot: ChatSlot) => void;
}) {
  return (
    <View className="max-w-[85%] self-start rounded-md border border-warning-border bg-warning-bg px-4 py-3.5">
      <Text
        accessibilityLabel="Assistente: Esse horário acabou de ficar indisponível"
        className="mb-1.5 text-body font-semibold text-warning-text"
      >
        Esse horário acabou de ficar indisponível
      </Text>
      <Text className="mb-3 text-body-sm text-ink-secondary">
        Outro colaborador confirmou {slot.time} antes de você. Escolha outra opção:
      </Text>
      <View accessibilityLabel="Outras opções" className="flex-row flex-wrap gap-2.5">
        {alternatives.map((alt) => (
          <SlotChip key={`${alt.date}-${alt.time}`} onPress={() => onPick(alt)}>
            {altLabel(alt, slot)}
          </SlotChip>
        ))}
      </View>
    </View>
  );
}

/** Confirmável: bolha cinza com o texto do assistente e o botão CONFIRMAR AGENDAMENTO. */
export function ConfirmCard({
  slot,
  therapistName,
  pending,
  onConfirm,
}: {
  slot: ChatSlot;
  therapistName: string;
  pending: boolean;
  onConfirm: () => void;
}) {
  const texto = `Perfeito. Confirmando sua sessão para ${slot.time} com a massoterapeuta ${therapistName}.`;
  return (
    <View className="max-w-[85%] self-start rounded-md bg-background px-4 py-3.5">
      <Text accessibilityLabel={`Assistente: ${texto}`} className="mb-3 text-body text-ink">
        {texto}
      </Text>
      <Button onPress={onConfirm} disabled={pending}>
        Confirmar agendamento
      </Button>
    </View>
  );
}
