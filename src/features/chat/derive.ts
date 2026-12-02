import { freeTimes, type BookedSlot } from "@/features/scheduling/derive";
import type { Slot } from "@/features/scheduling/types";
import { addBusinessDays, addDays, nextBusinessDayOnOrAfter, toISODate } from "@/lib/clock";
import { formatWeekdayShort, parseISODate } from "@/lib/dates";
import type { ChatSlot, SlotCheck, SuggestionGroup } from "./types";

/*
 * Derivação PURA do chat sobre o db único (camada de mock; com API real o assistente devolve isto). Sugestões = até 3
 * horários livres por dia (HOJE = 1º dia útil ≥ hoje; AMANHÃ = próximo dia útil). O protótipo mostra 14:00/15:00/16:30 e
 * 09:00/10:30/14:00 fixos; aqui vêm da mesma fonte de Home/Agendamento (divergência de dados documentada).
 */
const PER_DAY = 3;

/**
 * REGRA DE MOCK (A DEFINIR): o design simula um conflito ao escolher 15:00 ("outro colaborador confirmou antes de você").
 * Isolada aqui: não altera dados, não existe no back-end e não vaza para a UI — a tela só enxerga `SlotCheck.conflict`.
 * Se 15:00 não estiver entre as sugestões de HOJE, vale o último horário sugerido do dia (para a demonstração funcionar).
 */
export const SIMULATED_CONFLICT_TIME = "15:00";
const PREFERRED_NEXT_DAY_ALTERNATIVE = "10:30";

function dayLabel(date: Date, today: Date): string {
  const iso = toISODate(date);
  if (iso === toISODate(today)) return "HOJE";
  if (iso === toISODate(addDays(today, 1))) return "AMANHÃ";
  return formatWeekdayShort(date);
}

const toSlot = (date: Date, today: Date, time: string): ChatSlot => ({ date: toISODate(date), time, dayLabel: dayLabel(date, today) });

export function buildGroups(today: Date, slots: Slot[], booked: BookedSlot[]): SuggestionGroup[] {
  const first = nextBusinessDayOnOrAfter(today);
  return [first, addBusinessDays(first, 1)]
    .map((date) => ({
      label: dayLabel(date, today),
      slots: freeTimes(toISODate(date), slots, booked).slice(0, PER_DAY).map((time) => toSlot(date, today, time)),
    }))
    .filter((group) => group.slots.length > 0);
}

function isSimulatedConflict(slot: Pick<ChatSlot, "date" | "time">, groups: SuggestionGroup[]): boolean {
  const today = groups[0];
  if (!today || slot.date !== today.slots[0]?.date) return false;
  const times = today.slots.map((s) => s.time);
  return slot.time === (times.includes(SIMULATED_CONFLICT_TIME) ? SIMULATED_CONFLICT_TIME : times.at(-1));
}

/** Alternativas (como no design: um horário depois no mesmo dia e 10:30 no dia seguinte), sempre realmente livres. */
function alternativesFor(slot: Pick<ChatSlot, "date" | "time">, today: Date, slots: Slot[], booked: BookedSlot[]): ChatSlot[] {
  const date = parseISODate(slot.date);
  const sameDay = freeTimes(slot.date, slots, booked).filter((t) => t !== slot.time);
  const later = sameDay.find((t) => t > slot.time) ?? sameDay[0];
  const nextDate = addBusinessDays(date, 1);
  const nextTimes = freeTimes(toISODate(nextDate), slots, booked);
  const next = nextTimes.includes(PREFERRED_NEXT_DAY_ALTERNATIVE) ? PREFERRED_NEXT_DAY_ALTERNATIVE : nextTimes[0];
  return [later && toSlot(date, today, later), next && toSlot(nextDate, today, next)].filter((s): s is ChatSlot => Boolean(s));
}

export function checkSlot(slot: Pick<ChatSlot, "date" | "time">, today: Date, slots: Slot[], booked: BookedSlot[]): SlotCheck {
  const free = freeTimes(slot.date, slots, booked).includes(slot.time);
  const conflict = !free || isSimulatedConflict(slot, buildGroups(today, slots, booked));
  if (conflict) return { status: "conflict", alternatives: alternativesFor(slot, today, slots, booked) };
  const therapistName = slots.find((s) => s.date === slot.date && s.time === slot.time)?.therapistName ?? "";
  return { status: "available", therapistName };
}
