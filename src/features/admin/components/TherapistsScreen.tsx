import { Text, View } from "react-native";
import { Section } from "@/components/layout";
import { Badge, Banner, Button, Card, EmptyState, SkeletonLines } from "@/components/ui";
import { getUserMessage } from "@/lib/errors";
import { useTherapists } from "../hooks/use-admin-queries";

/**
 * Massoterapeutas (`/admin/massoterapeutas`): só listagem.
 *
 * A API publicada (`GET /massoterapeutas`) devolve nome, e-mail e situação — não há foto,
 * especialidade nem `PATCH` para editar a ficha, então o painel não oferece cadastro nem edição.
 */
export function TherapistsScreen() {
  const { data, isLoading, error, refetch } = useTherapists();

  return (
    <Section>
      <Text accessibilityRole="header" className="mb-6 font-display text-h2 font-semibold text-ink">
        Massoterapeutas
      </Text>
      {isLoading ? (
        <Card padding="lg">
          <SkeletonLines label="Carregando massoterapeutas" />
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
        <EmptyState title="Nenhum massoterapeuta cadastrado" description="Não há profissionais para exibir." />
      ) : null}
      {data && data.length > 0 ? (
        <View className="gap-5">
          {data.map((t) => (
            <View key={t.id} className="rounded-md border border-border bg-surface p-6">
              <View
                accessibilityElementsHidden
                className="mb-3.5 size-12 items-center justify-center rounded-full bg-blue-soft"
              >
                <Text className="text-[15px] font-bold text-brand-blue">{t.initials}</Text>
              </View>
              <Text className="mb-1 text-h3 font-semibold text-ink">{t.name}</Text>
              <Text className="mb-3 text-body-sm text-ink-secondary">{t.specialty}</Text>
              <Badge>{t.status}</Badge>
            </View>
          ))}
        </View>
      ) : null}
    </Section>
  );
}
