import { router } from "expo-router";
import { useState } from "react";
import { Text, View } from "react-native";
import { Section } from "@/components/layout";
import { Banner, Button, Card, Stepper, Textarea } from "@/components/ui";
import { SlotPicker, TherapistPicker, useSlotSelection } from "@/features/scheduling";
import { formatLongDate } from "@/lib/dates";
import { AppError, getUserMessage } from "@/lib/errors";
import { useBookAppointment } from "../hooks/use-appointment-mutations";
import { MIN_INTERVAL_DAYS, useMinInterval } from "../hooks/use-min-interval";

const STEPS = ["Data", "Horário", "Informações", "Confirmação"];

/**
 * Agendamento (`/agendamento`): Data → Horário → Informações → Confirmação (handoff §07).
 * Os passos aparecem só no Stepper — a linha de texto que os repetia saiu.
 * A data vem do calendário (`DateChooser`), que também aceita a data digitada.
 * Stepper indicativo (não navegável): data escolhida → passo 2; horário escolhido → passo 3.
 * CONFIRMAR fica desabilitado até haver horário. Conflito/erro ao confirmar é A DEFINIR no design:
 * Banner existente (conflito para SLOT_UNAVAILABLE, erro para o resto) acima das ações.
 *
 * Diferença em relação à web: as ações ficam empilhadas (CONFIRMAR acima, CANCELAR abaixo) em vez de
 * lado a lado à direita — em 375px o rótulo "CONFIRMAR AGENDAMENTO" não cabe ao lado de outro botão.
 */
export function BookingScreen() {
  const selection = useSlotSelection();
  const [notes, setNotes] = useState("");
  const book = useBookAppointment();
  const intervalo = useMinInterval();
  const { times, date, time, therapistId } = selection;
  const ready = date !== null && time !== null && !book.isPending;

  async function confirm() {
    if (!ready) return;
    try {
      const created = await book.mutateAsync({ date, time, notes, therapistId });
      router.replace(`/confirmacao?id=${created.id}`);
    } catch {
      /* o erro aparece via book.error */
    }
  }

  return (
    <Section width="lg">
      <Text accessibilityRole="header" className="font-display text-h2 font-semibold text-ink">
        Novo agendamento
      </Text>
      <View className="mb-3 mt-5">
        <Stepper steps={STEPS} current={time ? 3 : date ? 2 : 1} />
      </View>

      <Card padding="lg">
        {/* Regra de intervalo antecipada: evita escolher data e horário para só então levar o 409. */}
        {!intervalo.free && intervalo.nextAllowedDate ? (
          <Banner variant="conflict" className="mb-6">
            {`Você já tem uma sessão em ${formatLongDate(intervalo.blockingDate ?? "")}. Cada colaborador pode agendar uma sessão a cada ${MIN_INTERVAL_DAYS} dias, então o próximo agendamento só é possível a partir de ${formatLongDate(intervalo.nextAllowedDate)}.`}
          </Banner>
        ) : null}

        <TherapistPicker value={therapistId} onChange={selection.selectTherapist} />

        <SlotPicker
          date={date}
          onDateChange={selection.selectDate}
          times={times.data}
          timesLoading={times.isLoading}
          timesError={times.error}
          onRetryTimes={() => void times.refetch()}
          time={time}
          timeCleared={selection.timeCleared}
          onTimeChange={selection.selectTime}
          dateHeading="Escolha a data"
          timeHeading="Escolha o horário"
          minDate={intervalo.nextAllowedDate}
        />
        <View className="mb-6">
          <Textarea
            label="Observações (opcional)"
            sectionLabel
            placeholder="Alguma preferência ou informação para o massoterapeuta?"
            value={notes}
            onChangeText={setNotes}
          />
        </View>

        {book.error ? (
          <Banner
            variant={book.error instanceof AppError && book.error.code === "SLOT_UNAVAILABLE" ? "conflict" : "error"}
            className="mb-6"
          >
            {getUserMessage(book.error)}
          </Banner>
        ) : null}

        {/* Só leitor de tela: motivo do botão indisponível e andamento da ação. */}
        <View
          accessibilityLiveRegion="polite"
          accessibilityLabel={
            book.isPending ? "Confirmando agendamento…" : ready ? "" : "Escolha um horário para continuar."
          }
          className="h-0"
        />

        <View className="gap-3">
          <Button size="lg" block onPress={() => void confirm()} disabled={!ready}>
            Confirmar agendamento
          </Button>
          <Button variant="link" size="lg" block onPress={() => router.replace("/")}>
            Cancelar
          </Button>
        </View>
      </Card>
    </Section>
  );
}
