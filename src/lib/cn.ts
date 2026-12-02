/** Junta classes ignorando valores falsy. Suficiente para o projeto; evita dependência extra. */
export function cn(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(" ");
}
