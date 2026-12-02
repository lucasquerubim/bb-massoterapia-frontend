/** Relógio injetável: mocks e testes leem "hoje" daqui. Nunca chame `new Date()` em module scope ou no render. */
let current: () => Date = () => new Date();

export const now = (): Date => current();
export const setClock = (clock: () => Date): void => {
  current = clock;
};
export const resetClock = (): void => {
  current = () => new Date();
};

export function addDays(base: Date, days: number): Date {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  d.setDate(d.getDate() + days);
  return d;
}

/** "YYYY-MM-DD" no dia local. */
export function toISODate(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/*
 * Calendário de dias úteis (seg–sex). É regra de CALENDÁRIO dos mocks, não de negócio; feriados e a regra real de
 * agendamento são A VALIDAR com o back-end.
 */
export function isBusinessDay(d: Date): boolean {
  const day = d.getDay();
  return day !== 0 && day !== 6;
}

export function nextBusinessDayOnOrAfter(d: Date): Date {
  let cursor = addDays(d, 0);
  while (!isBusinessDay(cursor)) cursor = addDays(cursor, 1);
  return cursor;
}

/** Avança `n` dias úteis (n ≥ 0) a partir de `d`. */
export function addBusinessDays(d: Date, n: number): Date {
  let cursor = addDays(d, 0);
  let remaining = n;
  while (remaining > 0) {
    cursor = addDays(cursor, 1);
    if (isBusinessDay(cursor)) remaining--;
  }
  return cursor;
}

/** "HH:mm" local. */
export function toHHmm(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
