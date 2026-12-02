import { Pressable, View } from "react-native";
import { SendIcon } from "@/components/icons";
import { TextInput } from "@/components/ui";

/*
 * Rodapé do card: campo "Escreva sua mensagem..." (44px) + botão de enviar 44px azul.
 * O protótipo não define o envio de mensagem livre (A DEFINIR): o campo e o botão ficam visíveis e
 * desabilitados, como na web. Nenhum texto novo na interface.
 */
export function ChatInput() {
  return (
    <View className="mt-auto flex-row gap-2.5 border-t border-border pt-4">
      <TextInput
        accessibilityLabel="Escreva sua mensagem"
        accessibilityHint="O envio de mensagens livres ainda não está disponível."
        placeholder="Escreva sua mensagem..."
        editable={false}
        className="flex-1"
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Enviar mensagem"
        accessibilityState={{ disabled: true }}
        accessibilityHint="O envio de mensagens livres ainda não está disponível."
        disabled
        className="size-11 items-center justify-center rounded-sm bg-brand-blue"
      >
        <SendIcon size={18} color="#ffffff" />
      </Pressable>
    </View>
  );
}
