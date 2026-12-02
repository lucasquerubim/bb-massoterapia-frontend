/** Profissional como o colaborador o vê ao escolher com quem se atender. */
export type SchedulingTherapist = {
  id: string;
  name: string;
  initials: string;
  specialty: string;
};

/** Dia da grade "Disponibilidade nos próximos dias" (handoff §11). `label`: "HOJE", "AMANHÃ", "QUI"… */
export type AvailabilityDay = { label: string; count: number };

/**
 * Horário cadastrado pela administração. O colaborador só enxerga slots não bloqueados e não ocupados por agendamento ativo.
 * `endTime`: o design pede "horário fim" mas não define como a faixa vira sessões (A DEFINIR) — é apenas guardado.
 */
export type Slot = {
  id: string;
  date: string;
  time: string;
  endTime?: string;
  therapistName: string;
  blocked: boolean;
};
