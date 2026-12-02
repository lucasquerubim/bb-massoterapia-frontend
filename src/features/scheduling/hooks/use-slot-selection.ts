import { useState } from "react";
import { useBookableDates } from "./use-bookable-dates";
import { useTimes } from "./use-times";

/**
 * Seleção de data + horário do formulário de Agendamento. A 1ª data vem pré-selecionada (como no
 * protótipo) — derivada, sem effect; o horário nunca vem pré-selecionado. Trocar a data limpa o horário (`timeCleared`
 * permite anunciá-lo), e um horário que deixou de existir (ex.: após conflito) é descartado.
 */
export function useSlotSelection() {
  const dates = useBookableDates();
  const [pickedDate, setPickedDate] = useState<string | null>(null);
  const [pickedTime, setPickedTime] = useState<string | null>(null);
  const [timeCleared, setTimeCleared] = useState(false);
  // Profissional preferido: entra na consulta de horários (trocar de profissional pode mudar a grade).
  const [therapistId, setTherapistId] = useState<string | null>(null);

  const date = pickedDate ?? dates.data?.[0] ?? null;
  const times = useTimes(date, therapistId);
  const time = pickedTime !== null && times.data?.includes(pickedTime) ? pickedTime : null;

  return {
    dates,
    times,
    date,
    time,
    timeCleared,
    therapistId,
    selectTherapist(next: string | null) {
      if (next === therapistId) return;
      setTherapistId(next);
      setPickedTime(null);
    },
    selectDate(next: string) {
      if (next === date) return;
      setTimeCleared(time !== null);
      setPickedDate(next);
      setPickedTime(null);
    },
    selectTime(next: string) {
      setTimeCleared(false);
      setPickedTime(next);
    },
  };
}
