/*
 * Formatação de datas em pt-BR. Somente apresentação — nenhuma regra de negócio.
 * Datas de entrada são "YYYY-MM-DD" (dia local) ou `Date`; horas são "HH:mm".
 */
const LOCALE = "pt-BR";

export function parseISODate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
}

function toDate(value: string | Date): Date {
  return typeof value === "string" ? parseISODate(value) : value;
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** "Quinta-feira, 02 de outubro" */
export function formatLongDate(value: string | Date): string {
  const date = toDate(value);
  const weekday = capitalize(new Intl.DateTimeFormat(LOCALE, { weekday: "long" }).format(date));
  const day = new Intl.DateTimeFormat(LOCALE, { day: "2-digit" }).format(date);
  const month = new Intl.DateTimeFormat(LOCALE, { month: "long" }).format(date);
  return `${weekday}, ${day} de ${month}`;
}

/** "QUI" */
export function formatWeekdayShort(value: string | Date): string {
  return new Intl.DateTimeFormat(LOCALE, { weekday: "short" }).format(toDate(value)).replace(".", "").toUpperCase();
}

/** "02" */
export function formatDayNumber(value: string | Date): string {
  return new Intl.DateTimeFormat(LOCALE, { day: "2-digit" }).format(toDate(value));
}

/** "QUI 02" (colunas da grade semanal) */
export function formatWeekdayAndDay(value: string | Date): string {
  return `${formatWeekdayShort(value)} ${formatDayNumber(value)}`;
}

/** "18 de setembro" (sem dia da semana — itens do Histórico) */
export function formatDayMonth(value: string | Date): string {
  const date = toDate(value);
  const day = new Intl.DateTimeFormat(LOCALE, { day: "2-digit" }).format(date);
  const month = new Intl.DateTimeFormat(LOCALE, { month: "long" }).format(date);
  return `${day} de ${month}`;
}
