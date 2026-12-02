import { router } from "expo-router";
import { useState } from "react";
import { Text, View } from "react-native";
import { BackLink, Section } from "@/components/layout";
import { Banner, Button, Card, EmptyState, Select, SkeletonLines } from "@/components/ui";
import { getUserMessage } from "@/lib/errors";
import { useBlockSlot, useUpdateSlot } from "../hooks/use-admin-mutations";
import { useSlot, useTherapists } from "../hooks/use-admin-queries";
import type { AdminSlot, SlotStatus, Therapist } from "../types";

// Só o texto "disponível" está no design; os outros dois são provisórios (A DEFINIR).
const STATUS_TEXT: Record<SlotStatus, string> = {
  free: "Este horário está atualmente disponível para agendamento.",
  busy: "Este horário possui um agendamento.",
  blocked: "Este horário está bloqueado para agendamento.",
};

function Form({ slot, therapists }: { slot: AdminSlot; therapists: Therapist[] }) {
  const update = useUpdateSlot();
  const block = useBlockSlot();
  const [therapistName, setTherapistName] = useState(slot.therapistName);
  const pending = update.isPending || block.isPending;
  const error = update.error ?? block.error;

  async function run(action: () => Promise<unknown>) {
    if (pending) return;
    try {
      await action();
      router.replace("/admin/horarios");
    } catch {
      /* o erro aparece via update/block.error */
    }
  }

  return (
    <Card padding="lg">
      <View className="mb-5">
        <Select
          label="Massoterapeuta"
          uppercaseLabel
          value={therapistName}
          onChange={setTherapistName}
          options={therapists.map((t) => ({ value: t.name, label: t.name }))}
        />
      </View>
      <View className="mb-7">
        <Text className="mb-1.5 text-label font-semibold uppercase text-ink">Status</Text>
        <Text className="text-body-sm text-ink-secondary">{STATUS_TEXT[slot.status]}</Text>
      </View>

      {error ? (
        <Banner variant="error" className="mb-6">
          {getUserMessage(error)}
        </Banner>
      ) : null}
      <View
        accessibilityLiveRegion="polite"
        accessibilityLabel={pending ? "Salvando horário…" : ""}
        className="h-0"
      />

      {/* BLOQUEAR só para horário livre. Desbloquear não existe no design (A DEFINIR). */}
      <View className="gap-3">
        <Button size="lg" block onPress={() => void run(() => update.mutateAsync({ id: slot.id, therapistName }))} disabled={pending}>
          Salvar
        </Button>
        {slot.status === "free" ? (
          <Button
            variant="outline"
            size="lg"
            block
            onPress={() => void run(() => block.mutateAsync(slot.id))}
            disabled={pending}
          >
            Bloquear horário
          </Button>
        ) : null}
        <Button variant="link" size="lg" block onPress={() => router.replace("/admin/horarios")}>
          Cancelar
        </Button>
      </View>
    </Card>
  );
}

/** Editar horário (`/admin/horarios/[id]/editar`): MASSOTERAPEUTA, STATUS, BLOQUEAR / CANCELAR / SALVAR. */
export function EditSlotScreen({ id }: { id: string }) {
  const slot = useSlot(id);
  const therapists = useTherapists();
  const loading = slot.isLoading || therapists.isLoading;
  const error = slot.error ?? therapists.error;

  return (
    <Section width="sm">
      <View className="mb-5 flex-row">
        <BackLink href="/admin/horarios" />
      </View>
      <Text accessibilityRole="header" className="mb-6 font-display text-h2 font-semibold text-ink">
        Editar horário{slot.data ? ` · ${slot.data.time}` : ""}
      </Text>

      {loading ? (
        <Card padding="lg">
          <SkeletonLines label="Carregando horário" />
        </Card>
      ) : null}
      {error ? (
        <Banner
          variant="error"
          action={
            <Button
              variant="secondary"
              size="sm"
              onPress={() => {
                void slot.refetch();
                void therapists.refetch();
              }}
            >
              Tentar novamente
            </Button>
          }
        >
          {getUserMessage(error)}
        </Banner>
      ) : null}
      {/* Horário inexistente: visual A DEFINIR → EmptyState neutro. */}
      {!loading && !error && slot.data === null ? (
        <EmptyState
          title="Horário não encontrado"
          description="Este horário não existe mais."
          action={<Button onPress={() => router.replace("/admin/horarios")}>Voltar aos horários</Button>}
        />
      ) : null}
      {slot.data && therapists.data ? (
        <Form key={slot.data.id + slot.data.status} slot={slot.data} therapists={therapists.data} />
      ) : null}
    </Section>
  );
}
