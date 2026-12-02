import { router } from "expo-router";
import { Text, View } from "react-native";
import { BackLink, Section } from "@/components/layout";
import { Banner, Button, Card, SkeletonLines } from "@/components/ui";
import { getUserMessage } from "@/lib/errors";
import { useNextAppointment } from "../hooks/use-next-appointment";
import { AppointmentCard } from "./AppointmentCard";
import { NoAppointmentState } from "./NoAppointmentState";

/** "Próximo agendamento" (`/proximo-agendamento`): card invertido, REMARCAR + CANCELAR. */
export function NextAppointmentScreen() {
  const { data, isLoading, error, refetch } = useNextAppointment();

  return (
    <Section width="md">
      <View className="mb-5 flex-row">
        <BackLink href="/" />
      </View>
      <Text accessibilityRole="header" className="mb-5 font-display text-h2 font-semibold text-ink">
        Próximo agendamento
      </Text>

      {isLoading ? (
        <Card padding="lg">
          <SkeletonLines label="Carregando próximo agendamento" />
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

      {/* Sem próximo agendamento: visual A DEFINIR no design (estado neutro compartilhado). */}
      {!isLoading && !error && data === null ? <NoAppointmentState /> : null}

      {data ? (
        <>
          <View className="mb-5">
            <AppointmentCard appointment={data} variant="detail" />
          </View>
          <View className="flex-row gap-3">
            <Button
              variant="outline"
              size="xl"
              className="flex-1"
              onPress={() => router.push(`/cancelamento?id=${data.id}`)}
            >
              Cancelar
            </Button>
          </View>
        </>
      ) : null}
    </Section>
  );
}
