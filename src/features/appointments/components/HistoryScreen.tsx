import { Text, View } from "react-native";
import { router } from "expo-router";
import { Section } from "@/components/layout";
import { Banner, Button, Card, EmptyState, SkeletonLines } from "@/components/ui";
import { getUserMessage } from "@/lib/errors";
import { pluralize } from "@/lib/plural";
import { useHistory } from "../hooks/use-history";
import { HistoryItem } from "./HistoryItem";

/**
 * Histórico (`/historico`): título 22/600 mb24, lista vertical gap 12 ou estado vazio do design.
 * Sem filtros, busca ou paginação (não existem no design).
 */
export function HistoryScreen() {
  const { data, isLoading, error, refetch } = useHistory();

  return (
    <Section width="lg">
      <Text accessibilityRole="header" className="mb-6 font-display text-h2 font-semibold text-ink">
        Histórico de sessões
      </Text>
      {/* Região estável: anuncia o resultado da carga (lista/vazio aparecem em silêncio sem ela). */}
      <View
        accessibilityLiveRegion="polite"
        accessibilityLabel={
          data ? (data.length > 0 ? `${pluralize(data.length, "sessão", "sessões")} no histórico` : "Nenhuma sessão registrada") : ""
        }
        className="h-0"
      />

      {isLoading ? (
        <Card padding="lg">
          <SkeletonLines label="Carregando histórico" />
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
          title="Você ainda não tem sessões registradas"
          description="Que tal agendar sua primeira sessão de massoterapia?"
          action={<Button onPress={() => router.push("/agendamento")}>Agendar primeira sessão</Button>}
        />
      ) : null}

      {data && data.length > 0 ? (
        <View accessibilityLabel="Sessões anteriores" className="gap-3">
          {data.map((appointment) => (
            <HistoryItem key={appointment.id} appointment={appointment} />
          ))}
        </View>
      ) : null}
    </Section>
  );
}
