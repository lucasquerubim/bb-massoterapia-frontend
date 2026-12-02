import { router } from "expo-router";
import { useState } from "react";
import { Text, View } from "react-native";
import { AssistantIcon } from "@/components/icons";
import { Section } from "@/components/layout";
import { Banner, Button, Card, SkeletonLines } from "@/components/ui";
import { useBookAppointment } from "@/features/appointments";
import { useSession } from "@/features/auth";
import { AppError, getUserMessage } from "@/lib/errors";
import { useCheckSlot } from "../hooks/use-check-slot";
import { useChatConversation } from "../hooks/use-chat-conversation";
import type { ChatSlot, SlotCheck } from "../types";
import { ConfirmCard, ConflictCard } from "./ChatCards";
import { ChatInput } from "./ChatInput";
import { AssistantAvatar, AssistantMessage, SlotChip, SlotGroup, UserMessage } from "./ChatParts";

/**
 * Chat — "Assistente de agendamento" (`/chat`; handoff §06). Cabeçalho com avatar 40px + título 22/600;
 * card branco (p28, min-h 460, coluna com gap 18). A conversa NÃO é cumulativa (como no protótipo): mostra as
 * mensagens iniciais e a resposta à ÚLTIMA escolha — conflito ou confirmável. Confirmar agenda pelo mesmo
 * caminho do formulário (→ /confirmacao).
 * A DEFINIR no design (não implementado): envio de mensagem livre, "digitando…", fora-de-escopo.
 */
export function ChatScreen() {
  const session = useSession();
  const conversation = useChatConversation();
  const checkSlot = useCheckSlot();
  const book = useBookAppointment();
  const [selected, setSelected] = useState<ChatSlot | null>(null);
  const [check, setCheck] = useState<SlotCheck | null>(null);
  const firstName = session?.name.split(" ")[0];

  async function choose(slot: ChatSlot) {
    setSelected(slot);
    setCheck(null);
    try {
      setCheck(await checkSlot.mutateAsync(slot));
    } catch {
      /* o erro aparece via checkSlot.error */
    }
  }

  async function confirm() {
    if (!selected || book.isPending) return;
    try {
      const created = await book.mutateAsync({ date: selected.date, time: selected.time });
      router.replace(`/confirmacao?id=${created.id}`);
    } catch (error) {
      // Horário tomado entre a sugestão e a confirmação: o assistente reapresenta o conflito com alternativas.
      if (error instanceof AppError && error.code === "SLOT_UNAVAILABLE") await choose(selected);
    }
  }

  const groups = conversation.data?.groups ?? [];
  const failure =
    checkSlot.error ?? (book.error instanceof AppError && book.error.code === "SLOT_UNAVAILABLE" ? null : book.error);

  return (
    <Section width="lg">
      <View className="mb-5 flex-row items-center gap-3">
        <View
          accessibilityElementsHidden
          className="size-10 items-center justify-center rounded-[10px] bg-brand-blue"
        >
          <AssistantIcon variant="full" color="#fcfc30" />
        </View>
        <Text accessibilityRole="header" className="shrink font-display text-h2 font-semibold text-ink">
          Assistente de agendamento
        </Text>
      </View>

      <Card padding="lg" className="min-h-[460px] gap-[18px]">
        {conversation.isLoading ? <SkeletonLines label="Carregando conversa" /> : null}
        {conversation.error ? (
          <Banner
            variant="error"
            action={
              <Button variant="secondary" size="sm" onPress={() => void conversation.refetch()}>
                Tentar novamente
              </Button>
            }
          >
            {getUserMessage(conversation.error)}
          </Banner>
        ) : null}

        {conversation.data ? (
          <View accessibilityLabel="Conversa com o assistente" className="gap-[18px]">
            <AssistantMessage>
              {`Olá${firstName ? ` ${firstName}` : ""}! Posso te ajudar a agendar sua próxima sessão de massoterapia. Qual dia funciona melhor pra você?`}
            </AssistantMessage>
            <UserMessage>{conversation.data.userMessage}</UserMessage>

            {groups.length > 0 ? (
              <View className="max-w-[85%] flex-row gap-2.5 self-start">
                <AssistantAvatar />
                <View className="flex-1">
                  <View className="mb-2.5 rounded-md bg-background px-4 py-3.5">
                    <Text
                      accessibilityLabel={`Assistente: ${conversation.data.suggestionsIntro}`}
                      className="text-body text-ink"
                    >
                      {conversation.data.suggestionsIntro}
                    </Text>
                  </View>
                  {groups.map((group) => (
                    <SlotGroup key={group.label} label={group.label}>
                      {group.slots.map((slot) => (
                        <SlotChip
                          key={`${slot.date}-${slot.time}`}
                          selected={selected?.date === slot.date && selected.time === slot.time}
                          onPress={() => void choose(slot)}
                        >
                          {slot.time}
                        </SlotChip>
                      ))}
                    </SlotGroup>
                  ))}
                </View>
              </View>
            ) : (
              // Sem horários: visual/copy A DEFINIR no design → bolha neutra do assistente.
              <AssistantMessage wide>Não encontrei horários disponíveis nos próximos dias.</AssistantMessage>
            )}

            {selected ? (
              <View accessibilityLabel="Resposta do assistente" className="gap-[18px]">
                <UserMessage>{`Fechado, pode confirmar ${selected.time}.`}</UserMessage>
                {check?.status === "conflict" ? (
                  <ConflictCard slot={selected} alternatives={check.alternatives} onPick={(s) => void choose(s)} />
                ) : null}
                {check?.status === "available" ? (
                  <ConfirmCard
                    slot={selected}
                    therapistName={check.therapistName}
                    pending={book.isPending}
                    onConfirm={() => void confirm()}
                  />
                ) : null}
              </View>
            ) : null}
          </View>
        ) : null}

        {failure ? <Banner variant="error">{getUserMessage(failure)}</Banner> : null}
        <View
          accessibilityLiveRegion="polite"
          accessibilityLabel={
            checkSlot.isPending ? "Verificando horário…" : book.isPending ? "Confirmando agendamento…" : ""
          }
          className="h-0"
        />

        <ChatInput />
      </Card>
    </Section>
  );
}
