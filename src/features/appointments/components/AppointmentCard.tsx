import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { formatLongDate } from "@/lib/dates";
import { statusLabel } from "../status";
import type { Appointment } from "../types";

/*
 * AppointmentCard — anatomia do handoff §05 (DD-006: inversão azul + amarelo só em destaques institucionais).
 *  - summary (Home): rótulo "PRÓXIMO AGENDAMENTO" (12px/700, ls .5, amarelo), data em Poppins 24/600 branca,
 *    linha de apoio 14px em azul suave, ação abaixo.
 *  - detail (Próximo agendamento): rótulo = status; data 24/600; três linhas (terapeuta, local, duração).
 *
 * Diferença em relação à web: em `summary` a ação fica ABAIXO do texto, não à direita — em 375px de largura
 * o layout lado a lado do desktop esmagaria a data (na web isso já acontecia via `flex-wrap`).
 * Apenas formatação: nenhuma regra de negócio.
 */
type AppointmentCardProps = {
  appointment: Appointment;
  variant: "summary" | "detail";
  /** Ação do card (somente `summary`), ex.: botão VER DETALHES. */
  action?: ReactNode;
};

export function AppointmentCard({ appointment, variant, action }: AppointmentCardProps) {
  const when = `${formatLongDate(appointment.date)} · ${appointment.time}`;

  if (variant === "summary") {
    return (
      <View className="rounded-md bg-brand-blue px-7 py-8">
        <Text className="mb-2.5 text-label font-bold tracking-[0.5px] text-brand-yellow">
          PRÓXIMO AGENDAMENTO
        </Text>
        <Text accessibilityRole="header" className="mb-1.5 font-display text-[24px] font-semibold text-surface">
          {when}
        </Text>
        <Text className="text-body text-blue-soft">
          Massoterapeuta {appointment.therapistName} · {appointment.location}
        </Text>
        {action ? <View className="mt-5 self-start">{action}</View> : null}
      </View>
    );
  }

  return (
    <View className="rounded-md bg-brand-blue p-8">
      <Text className="mb-3 text-label font-bold tracking-[0.5px] text-brand-yellow">
        {statusLabel(appointment.status)}
      </Text>
      <Text accessibilityRole="header" className="mb-3.5 font-display text-[24px] font-semibold text-surface">
        {when}
      </Text>
      <View className="gap-1.5">
        <Text className="text-body text-blue-soft">Massoterapeuta: {appointment.therapistName}</Text>
        <Text className="text-body text-blue-soft">Local: {appointment.location}</Text>
        <Text className="text-body text-blue-soft">Duração: {appointment.durationMinutes} minutos</Text>
      </View>
    </View>
  );
}
