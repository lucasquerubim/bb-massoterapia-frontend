import { router } from "expo-router";
import { Banner, Button, Card, SkeletonLines } from "@/components/ui";
import { getUserMessage } from "@/lib/errors";
import { Section } from "./Section";

/** Estado de carregamento de tela (skeleton do design, nunca tela em branco). */
export function LoadingState() {
  return (
    <Section width="lg">
      <Card padding="lg">
        <SkeletonLines label="Carregando conteúdo" />
      </Card>
    </Section>
  );
}

/** Erro de tela: mensagem mapeada (nunca o texto cru da exceção) + "tentar novamente", como no design. */
export function ErrorState({ error, reset }: { error: unknown; reset: () => void }) {
  return (
    <Section width="lg">
      <Banner
        variant="error"
        action={
          <Button variant="secondary" size="sm" onPress={reset}>
            Tentar novamente
          </Button>
        }
      >
        {getUserMessage(error)}
      </Banner>
    </Section>
  );
}

/** Rota desconhecida: sem tela no design (A DEFINIR). Mensagem neutra + volta ao início. */
export function NotFoundState() {
  return (
    <Section width="sm" className="items-center">
      <Button variant="link" onPress={() => router.replace("/")}>
        Voltar ao início
      </Button>
    </Section>
  );
}
