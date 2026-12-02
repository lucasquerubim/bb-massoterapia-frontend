import { router } from "expo-router";
import { Text, View } from "react-native";
import { BackLink, Section } from "@/components/layout";
import { Banner, Button, Card, SkeletonLines } from "@/components/ui";
import { formatLongDate } from "@/lib/dates";
import { getUserMessage } from "@/lib/errors";
import { useAppointment } from "../hooks/use-appointment";
import { useCancelAppointment } from "../hooks/use-appointment-mutations";
import { isActiveAppointment } from "../types";
import { NoAppointmentState } from "./NoAppointmentState";

/**
 * Cancelamento (`/cancelamento?id=`): exatamente o fluxo do design — resumo + MANTER SESSÃO /
 * CONFIRMAR CANCELAMENTO, sem modal nem confirmação extra. Ao confirmar, volta à Home, que passa a
 * refletir a ausência de próximo agendamento. O design NÃO tem tela de sucesso do cancelamento: A DEFINIR.
 */
export function CancelScreen({ id }: { id?: string }) {
  const { data, isLoading, error, refetch } = useAppointment(id);
  const cancel = useCancelAppointment();
  const actionable = Boolean(data && isActiveAppointment(data));

  async function confirm() {
    if (!id || !actionable || cancel.isPending) return;
    try {
      await cancel.mutateAsync(id);
      router.replace("/");
    } catch {
      /* o erro aparece via cancel.error */
    }
  }

  return (
    <Section width="sm">
      <View className="mb-5 flex-row">
        <BackLink href="/proximo-agendamento" />
      </View>

      {isLoading ? (
        <Card padding="lg">
          <SkeletonLines label="Carregando agendamento" />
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
      {!isLoading && !error && !actionable ? <NoAppointmentState /> : null}

      {data && actionable ? (
        <>
          <Text accessibilityRole="header" className="mb-2 font-display text-h2 font-semibold text-ink">
            Cancelar agendamento
          </Text>
          <Text className="mb-6 text-body text-ink-secondary">
            Tem certeza que deseja cancelar esta sessão? Essa ação não pode ser desfeita.
          </Text>
          <Card className="mb-6">
            <Text className="mb-1.5 text-h3 font-semibold text-ink">
              {formatLongDate(data.date)} · {data.time}
            </Text>
            <Text className="text-body-sm text-ink-secondary">
              Massoterapeuta {data.therapistName} · {data.location}
            </Text>
          </Card>

          {cancel.error ? (
            <Banner variant="error" className="mb-6">
              {getUserMessage(cancel.error)}
            </Banner>
          ) : null}

          <View
            accessibilityLiveRegion="polite"
            accessibilityLabel={cancel.isPending ? "Cancelando agendamento…" : ""}
            className="h-0"
          />

          <View className="gap-3">
            <Button size="lg" block onPress={() => void confirm()} disabled={cancel.isPending}>
              Confirmar cancelamento
            </Button>
            <Button variant="link" size="lg" block onPress={() => router.replace("/proximo-agendamento")}>
              Manter sessão
            </Button>
          </View>
        </>
      ) : null}
    </Section>
  );
}
