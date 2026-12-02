import { router } from "expo-router";
import { Text, View } from "react-native";
import { Section } from "@/components/layout";
import { Banner, Button, Card, SkeletonLines } from "@/components/ui";
import { formatLongDate } from "@/lib/dates";
import { getUserMessage } from "@/lib/errors";
import { useAppointment } from "../hooks/use-appointment";
import { isActiveAppointment } from "../types";
import { NoAppointmentState } from "./NoAppointmentState";
import { SuccessCheck } from "./SuccessCheck";

/** Confirmação (`/confirmacao?id=`): recibo do agendamento/remarcação, centralizado. */
export function ConfirmationScreen({ id }: { id?: string }) {
  const { data, isLoading, error, refetch } = useAppointment(id);
  const confirmed = Boolean(data && isActiveAppointment(data));

  return (
    <Section width="sm" padding="confirm">
      {isLoading ? (
        <Card padding="lg">
          <SkeletonLines label="Carregando confirmação" />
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
      {!isLoading && !error && !confirmed ? <NoAppointmentState /> : null}

      {data && confirmed ? (
        <View className="items-center">
          <SuccessCheck />
          <Text
            accessibilityRole="header"
            className="mb-2 text-center font-display text-[24px] font-semibold text-ink"
          >
            Sessão confirmada
          </Text>
          <Text className="mb-8 text-center text-body text-ink-secondary">
            Você vai receber um lembrete antes do horário.
          </Text>
          <Card padding="lg" className="mb-7 self-stretch">
            <Text className="mb-2 text-label font-bold tracking-[0.4px] text-brand-blue">DETALHES DA SESSÃO</Text>
            <Text className="mb-1.5 text-[18px] font-semibold text-ink">
              {formatLongDate(data.date)} · {data.time}
            </Text>
            <Text className="text-body text-ink-secondary">
              Massoterapeuta {data.therapistName} · {data.location}
            </Text>
          </Card>
          <Button size="lg" className="px-7" onPress={() => router.replace("/")}>
            Voltar ao início
          </Button>
        </View>
      ) : null}
    </Section>
  );
}
