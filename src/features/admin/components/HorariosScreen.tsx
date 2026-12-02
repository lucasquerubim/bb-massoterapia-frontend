import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { Section } from "@/components/layout";
import { Banner, Button, Card, EmptyState, SkeletonLines } from "@/components/ui";
import { cn } from "@/lib/cn";
import { formatLongDate, formatWeekdayAndDay } from "@/lib/dates";
import { getUserMessage } from "@/lib/errors";
import { useWeek } from "../hooks/use-admin-queries";
import type { SlotStatus } from "../types";

// Estilos dos chips do design; o status também vai no nome acessível (DD-007).
const CHIP: Record<SlotStatus, { box: string; text: string; label: string }> = {
  free: { box: "border-border bg-surface", text: "text-ink", label: "livre" },
  busy: { box: "border-blue-soft bg-blue-soft", text: "text-brand-blue", label: "ocupado" },
  blocked: { box: "border-border bg-background", text: "text-ink-secondary", label: "bloqueado" },
};

/**
 * Gestão de horários (`/admin/horarios`): um card por dia; cada chip leva à edição do horário.
 * Na web era uma grade `auto-fit(140)`; no celular os dias ficam empilhados (em 375px duas colunas
 * de chips já ocupariam a linha inteira).
 */
export function HorariosScreen() {
  const { data, isLoading, error, refetch } = useWeek();

  return (
    <Section>
      <View className="mb-6 gap-3">
        <Text accessibilityRole="header" className="font-display text-h2 font-semibold text-ink">
          Gestão de horários
        </Text>
        <Button className="px-5" onPress={() => router.push("/admin/horarios/novo")}>
          Criar horário
        </Button>
      </View>

      {isLoading ? (
        <Card padding="lg">
          <SkeletonLines label="Carregando horários" />
        </Card>
      ) : null}
      {error ? (
        <Banner
          variant="error"
          action={
            <Button variant="secondary" size="sm" onPress={() => void refetch()}>
              Tentar novamente
            </Button>
          }
        >
          {getUserMessage(error)}
        </Banner>
      ) : null}
      {data && data.length === 0 ? (
        <EmptyState
          title="Nenhum horário cadastrado"
          description="Crie um horário para começar a receber agendamentos."
        />
      ) : null}
      {data && data.length > 0 ? (
        <View className="gap-3.5">
          {data.map((day) => (
            <View key={day.date} className="rounded-md border border-border bg-surface p-[18px]">
              <Text accessibilityRole="header" className="mb-3 text-label font-bold text-brand-blue">
                {formatWeekdayAndDay(day.date)}
              </Text>
              {day.slots.length === 0 ? (
                <Text className="text-body-sm text-ink-secondary">Nenhum horário neste dia.</Text>
              ) : (
                <View className="flex-row flex-wrap gap-2">
                  {day.slots.map((slot) => (
                    <Pressable
                      key={slot.id}
                      accessibilityRole="button"
                      accessibilityLabel={`${slot.time}, ${formatLongDate(day.date)}, ${CHIP[slot.status].label}, editar horário`}
                      onPress={() => router.push(`/admin/horarios/${slot.id}/editar`)}
                      className={cn("min-h-11 justify-center rounded-sm border px-3 py-2", CHIP[slot.status].box)}
                    >
                      <Text className={cn("text-body-sm font-semibold", CHIP[slot.status].text)}>{slot.time}</Text>
                    </Pressable>
                  ))}
                </View>
              )}
            </View>
          ))}
        </View>
      ) : null}
    </Section>
  );
}
