import { router } from "expo-router";
import { Text, View } from "react-native";
import { Section } from "@/components/layout";
import { Badge, Banner, Button, Card, EmptyState, SkeletonLines } from "@/components/ui";
import { addDays, toISODate } from "@/lib/clock";
import { formatDayMonth } from "@/lib/dates";
import { MIN_INTERVAL_DAYS } from "@/features/appointments";
import { getUserMessage } from "@/lib/errors";
import { useAgenda } from "../hooks/use-admin-queries";
import type { AgendaEntry } from "../types";

const info = (e: AgendaEntry): string => {
  if (e.status === "LIVRE") return "Disponível";
  if (e.status === "BLOQUEADO") return "Bloqueado pela administração";
  return `${e.therapistName} · Colaborador ${e.collaboratorName}`;
};

/** Regra de 15 dias vista do painel: quando o colaborador da linha poderá agendar de novo. */
function proximaSessaoPermitida(dataDaAgenda: string): string {
  const [ano, mes, dia] = dataDaAgenda.split("-").map(Number);
  const base = new Date(ano ?? 1970, (mes ?? 1) - 1, dia ?? 1);
  return formatDayMonth(toISODate(addDays(base, MIN_INTERVAL_DAYS)));
}

/**
 * Agenda (`/admin/agenda`): "Agenda de hoje · DD de mês" + CRIAR HORÁRIO; linhas `hora | info | status`.
 * Nas linhas com sessão marcada aparece também a partir de quando aquele colaborador pode agendar de
 * novo — a mesma regra de 15 dias que o aplicativo do colaborador mostra, para a administração poder
 * responder a pergunta sem ir ao banco.
 * Status sempre em texto (badge), com a cor como sinal adicional (handoff §08). Sem ações por linha
 * (o design não as prevê). A data vem do serviço (relógio injetável), nunca fixa.
 */
export function AdminAgendaScreen() {
  const { data, isLoading, error, refetch } = useAgenda();

  return (
    <Section>
      <View className="mb-6 gap-3">
        <Text accessibilityRole="header" className="font-display text-h2 font-semibold text-ink">
          Agenda de hoje{data ? ` · ${formatDayMonth(data.date)}` : ""}
        </Text>
        <Button className="px-5" onPress={() => router.push("/admin/horarios/novo")}>
          Criar horário
        </Button>
      </View>

      {isLoading ? (
        <Card padding="lg">
          <SkeletonLines label="Carregando agenda" />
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
      {/* Sem horários no dia: visual A DEFINIR no design → EmptyState neutro, copy provisório. */}
      {data && data.entries.length === 0 ? (
        <EmptyState
          title="Nenhum horário cadastrado para hoje"
          description="Crie um horário para começar a receber agendamentos."
        />
      ) : null}
      {data && data.entries.length > 0 ? (
        <View
          accessibilityLabel="Horários de hoje"
          className="overflow-hidden rounded-md border border-border bg-surface"
        >
          {data.entries.map((entry) => {
            const quiet = entry.status === "LIVRE" || entry.status === "BLOQUEADO";
            return (
              <View
                key={entry.slotId}
                className="flex-row items-center gap-4 border-b border-border px-6 py-[18px]"
              >
                <Text className="w-14 text-body font-bold text-ink">{entry.time}</Text>
                <View className="flex-1">
                  <Text className={`text-body ${quiet ? "text-ink-secondary" : "text-ink"}`}>{info(entry)}</Text>
                  {!quiet ? (
                    <Text className="text-label text-ink-secondary">
                      Próxima sessão deste colaborador a partir de {proximaSessaoPermitida(data.date)}
                    </Text>
                  ) : null}
                </View>
                <Badge size="sm" tone={quiet ? "neutral" : "tonal"}>
                  {entry.status}
                </Badge>
              </View>
            );
          })}
        </View>
      ) : null}
    </Section>
  );
}
