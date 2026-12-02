/** Status de um horário no painel: `busy` = tem agendamento ativo. */
export type SlotStatus = "free" | "busy" | "blocked";

/** Status exibido como texto nas linhas da Agenda (nunca só cor — DD-007). */
export type AgendaStatus = "LIVRE" | "AGENDADO" | "CONFIRMADO" | "BLOQUEADO";

export type AgendaEntry = {
  slotId: string;
  time: string;
  status: AgendaStatus;
  therapistName?: string;
  collaboratorName?: string;
};

export type Agenda = { date: string; entries: AgendaEntry[] };

export type WeekSlot = { id: string; time: string; status: SlotStatus };
export type WeekDay = { date: string; slots: WeekSlot[] };

export type AdminSlot = {
  id: string;
  date: string;
  time: string;
  endTime?: string;
  therapistName: string;
  status: SlotStatus;
};

export type Therapist = { id: string; name: string; initials: string; specialty: string; status: "ATIVA" };

/** "HORÁRIO INÍCIO" / "HORÁRIO FIM" do formulário de criação. */
export type CreateSlotInput = { date: string; startTime: string; endTime: string; therapistName: string };
export type UpdateSlotInput = { therapistName: string };
