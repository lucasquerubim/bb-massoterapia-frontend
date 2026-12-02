import { addBusinessDays, addDays, nextBusinessDayOnOrAfter, toISODate } from "@/lib/clock";
import { formatWeekdayShort } from "@/lib/dates";
import type { AvailabilityDay, Slot } from "./types";

/*
 * Derivação PURA da disponibilidade (camada de mock; com API real o back-end devolve isto pronto): horário livre = slot
 * não bloqueado e sem agendamento ativo no mesmo dia/horário. "Hoje" conta na Home mas não é agendável pelo formulário
 * (o protótipo oferece datas a partir de amanhã) — A VALIDAR com o design.
 */
export type BookedSlot = { date: string; time: string };

export function freeTimes(isoDate: string, slots: Slot[], booked: BookedSlot[]): string[] {
  const taken = new Set(booked.filter((b) => b.date === isoDate).map((b) => b.time));
  return slots
    .filter((s) => s.date === isoDate && !s.blocked && !taken.has(s.time))
    .map((s) => s.time)
    .sort();
}

/** 5 dias úteis a partir de amanhã (protótipo: QUA 01 … TER 07). */
export function bookableDates(today: Date): string[] {
  return Array.from({ length: 5 }, (_, i) => toISODate(addBusinessDays(today, i + 1)));
}

/** Home: 4 dias úteis a partir do primeiro dia útil ≥ hoje; rótulos HOJE / AMANHÃ / dia da semana. */
export function availabilityDays(today: Date, slots: Slot[], booked: BookedSlot[]): AvailabilityDay[] {
  const first = nextBusinessDayOnOrAfter(today);
  const todayISO = toISODate(today);
  const tomorrowISO = toISODate(addDays(today, 1));
  return Array.from({ length: 4 }, (_, i) => {
    const date = addBusinessDays(first, i);
    const iso = toISODate(date);
    const label = iso === todayISO ? "HOJE" : iso === tomorrowISO ? "AMANHÃ" : formatWeekdayShort(date);
    return { label, count: freeTimes(iso, slots, booked).length };
  });
}
