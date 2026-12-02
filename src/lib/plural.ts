/** "1 horário" / "3 horários". O design só mostra plurais; 0 e N usam o plural. */
export function pluralize(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`;
}
