import { router } from "expo-router";
import { Button, EmptyState } from "@/components/ui";

/**
 * Sem agendamento (ou não acionável: inexistente, cancelado, id ausente). Visual A DEFINIR no design:
 * EmptyState existente, texto neutro provisório, ação "AGENDAR" → /agendamento.
 */
export function NoAppointmentState() {
  return (
    <EmptyState
      title="Você não tem agendamentos futuros"
      description="Que tal agendar uma sessão de massoterapia?"
      action={<Button onPress={() => router.push("/agendamento")}>Agendar</Button>}
    />
  );
}
