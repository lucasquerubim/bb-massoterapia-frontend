/** Horário oferecido no chat. `dayLabel`: "HOJE", "AMANHÃ" ou o dia da semana ("SEG"). */
export type ChatSlot = { date: string; time: string; dayLabel: string };

/** Grupo de sugestões com rótulo (HOJE / AMANHÃ). */
export type SuggestionGroup = { label: string; slots: ChatSlot[] };

/** Resposta do assistente para uma escolha: confirmável (com o massoterapeuta) ou conflito (com alternativas). */
export type SlotCheck =
  | { status: "available"; therapistName: string }
  | { status: "conflict"; alternatives: ChatSlot[] };

/** Trechos da conversa que vêm do serviço (a saudação usa o nome da sessão e é montada na tela). */
export type ChatConversation = { userMessage: string; suggestionsIntro: string; groups: SuggestionGroup[] };
