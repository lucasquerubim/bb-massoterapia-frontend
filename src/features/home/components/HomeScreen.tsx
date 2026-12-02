import { router } from "expo-router";
import { Text, View } from "react-native";
import { CalendarIcon, ClockIcon, RobotIcon } from "@/components/icons";
import { Section } from "@/components/layout";
import { Banner, Button, Card, SkeletonLines } from "@/components/ui";
import { AppointmentCard, useNextAppointment } from "@/features/appointments";
import { useSession } from "@/features/auth";
import { useAvailability } from "@/features/scheduling";
import { getUserMessage } from "@/lib/errors";
import { AvailabilityGrid } from "./AvailabilityGrid";
import { ShortcutCard } from "./ShortcutCard";

/** Home (`/`): saudação, hero do próximo agendamento, 3 atalhos e disponibilidade — nada além do design (DD-005). */
export function HomeScreen() {
  const session = useSession();
  const next = useNextAppointment();
  const availability = useAvailability();
  const firstName = session?.name.split(" ")[0];

  return (
    <Section padding="spacious">
      <Text accessibilityRole="header" className="mb-8 font-display text-[30px] text-ink">
        <Text className="font-normal">Olá{firstName ? `, ${firstName}` : ""}.</Text>{" "}
        <Text className="font-bold text-brand-blue">Que bom te ver.</Text>
      </Text>

      {/* Hero. Sem próximo agendamento: visual A DEFINIR no design → hero omitido (sem copy inventado). */}
      {next.isLoading ? (
        <Card padding="lg" className="mb-6 min-h-[140px]">
          <SkeletonLines label="Carregando próximo agendamento" />
        </Card>
      ) : null}
      {next.error ? (
        <Banner
          className="mb-6"
          variant="error"
          action={
            <Button variant="secondary" size="sm" onPress={() => void next.refetch()}>
              Tentar novamente
            </Button>
          }
        >
          {getUserMessage(next.error)}
        </Banner>
      ) : null}
      {next.data ? (
        <View className="mb-6">
          <AppointmentCard
            appointment={next.data}
            variant="summary"
            action={<Button onPress={() => router.push("/proximo-agendamento")}>Ver detalhes</Button>}
          />
        </View>
      ) : null}

      {/* Atalhos: uma coluna no celular (na web eram 3 colunas `auto-fit minmax(220px,1fr)`). */}
      <View className="mb-6 gap-5">
        <ShortcutCard
          onPress={() => router.push("/agendamento")}
          icon={<CalendarIcon />}
          title="Novo agendamento"
          description="Escolha data e horário"
        />
        <ShortcutCard
          onPress={() => router.push("/chat")}
          icon={<RobotIcon />}
          title="Falar com o assistente"
          description="Agende conversando pelo chat"
        />
        <ShortcutCard
          onPress={() => router.push("/historico")}
          icon={<ClockIcon />}
          title="Histórico de sessões"
          description="Veja suas sessões anteriores"
        />
      </View>

      <Card padding="lg">
        <Text accessibilityRole="header" className="mb-4 text-h3 font-semibold text-ink">
          Disponibilidade nos próximos dias
        </Text>
        {availability.isLoading ? <SkeletonLines label="Carregando disponibilidade" /> : null}
        {availability.error ? (
          <Banner
            variant="error"
            action={
              <Button variant="secondary" size="sm" onPress={() => void availability.refetch()}>
                Tentar novamente
              </Button>
            }
          >
            {getUserMessage(availability.error)}
          </Banner>
        ) : null}
        {availability.data && availability.data.length > 0 ? (
          <AvailabilityGrid days={availability.data} />
        ) : null}
      </Card>
    </Section>
  );
}
