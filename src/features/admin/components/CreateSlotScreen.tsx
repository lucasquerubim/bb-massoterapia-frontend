import { zodResolver } from "@hookform/resolvers/zod";
import { router } from "expo-router";
import { Controller, useForm } from "react-hook-form";
import { Text, View } from "react-native";
import { BackLink, Section } from "@/components/layout";
import { Banner, Button, Card, DateField, Select, SkeletonLines } from "@/components/ui";
import { addDays, now } from "@/lib/clock";
import { getUserMessage } from "@/lib/errors";
import {
  INTERVALOS_ATENDIMENTO,
  JANELA_AGENDA_DIAS,
  intervaloParaRotulo,
  intervaloParaValor,
  valorParaIntervalo,
} from "../calendario";
import { useCreateSlot } from "../hooks/use-admin-mutations";
import { useTherapists } from "../hooks/use-admin-queries";
import { createSlotSchema, type CreateSlotValues } from "../schemas";
import type { Therapist } from "../types";

const OPCOES_INTERVALO = INTERVALOS_ATENDIMENTO.map((i) => ({
  value: intervaloParaValor(i),
  label: intervaloParaRotulo(i),
}));

function Form({ therapists }: { therapists: Therapist[] }) {
  const create = useCreateSlot();
  const hoje = now();
  const { control, handleSubmit, formState } = useForm<CreateSlotValues>({
    resolver: zodResolver(createSlotSchema),
    // O protótipo trazia 09:00–18:00, que o banco recusa: o padrão agora é o 1º intervalo da grade.
    defaultValues: {
      date: "",
      intervalo: OPCOES_INTERVALO[0]?.value ?? "",
      therapistName: therapists[0]?.name ?? "",
    },
  });
  const { errors } = formState;

  const onSubmit = handleSubmit(async (values) => {
    if (create.isPending) return;
    const intervalo = valorParaIntervalo(values.intervalo);
    if (!intervalo) return; // o schema já barra; aqui é só o estreitamento de tipo
    try {
      await create.mutateAsync({
        date: values.date,
        startTime: intervalo.startTime,
        endTime: intervalo.endTime,
        therapistName: values.therapistName,
      });
      router.replace("/admin/horarios");
    } catch {
      /* o erro aparece via create.error */
    }
  });

  return (
    <Card padding="lg">
      <View className="mb-5">
        <Controller
          control={control}
          name="date"
          render={({ field }) => (
            <DateField
              label="Data"
              value={field.value}
              onChange={field.onChange}
              error={errors.date?.message}
              // O back-end mantém a agenda só nesta janela; fora dela a criação é recusada.
              minimumDate={hoje}
              maximumDate={addDays(hoje, JANELA_AGENDA_DIAS)}
            />
          )}
        />
      </View>
      {/*
        O design tinha "HORÁRIO INÍCIO" e "HORÁRIO FIM" livres. O banco só aceita os intervalos de
        `agenda_permite` (migration 007), então o formulário oferece a grade em vez de hora livre —
        caso contrário toda tentativa voltaria como 409. Divergência do design, registrada.
      */}
      <View className="mb-5">
        <Controller
          control={control}
          name="intervalo"
          render={({ field }) => (
            <Select
              label="Intervalo"
              uppercaseLabel
              value={field.value}
              onChange={field.onChange}
              options={OPCOES_INTERVALO}
              error={errors.intervalo?.message}
              hint="Dias úteis, exceto feriados nacionais."
            />
          )}
        />
      </View>
      <View className="mb-7">
        <Controller
          control={control}
          name="therapistName"
          render={({ field }) => (
            <Select
              label="Massoterapeuta"
              uppercaseLabel
              value={field.value}
              onChange={field.onChange}
              options={therapists.map((t) => ({ value: t.name, label: t.name }))}
              error={errors.therapistName?.message}
            />
          )}
        />
      </View>

      {create.error ? (
        <Banner variant="error" className="mb-6">
          {getUserMessage(create.error)}
        </Banner>
      ) : null}
      <View
        accessibilityLiveRegion="polite"
        accessibilityLabel={create.isPending ? "Salvando horário…" : ""}
        className="h-0"
      />

      <View className="gap-3">
        <Button size="lg" block onPress={() => void onSubmit()} disabled={create.isPending}>
          Salvar horário
        </Button>
        <Button variant="link" size="lg" block onPress={() => router.replace("/admin/horarios")}>
          Cancelar
        </Button>
      </View>
    </Card>
  );
}

/** Criar horário (`/admin/horarios/novo`): DATA, HORÁRIO INÍCIO/FIM e MASSOTERAPEUTA. */
export function CreateSlotScreen() {
  const therapists = useTherapists();

  return (
    <Section width="sm">
      <View className="mb-5 flex-row">
        <BackLink href="/admin/horarios" />
      </View>
      <Text accessibilityRole="header" className="mb-6 font-display text-h2 font-semibold text-ink">
        Criar horário
      </Text>
      {therapists.isLoading ? (
        <Card padding="lg">
          <SkeletonLines label="Carregando formulário" />
        </Card>
      ) : null}
      {therapists.error ? (
        <Banner
          variant="error"
          action={
            <Button variant="secondary" size="sm" onPress={() => void therapists.refetch()}>
              Tentar novamente
            </Button>
          }
        >
          {getUserMessage(therapists.error)}
        </Banner>
      ) : null}
      {therapists.data ? <Form therapists={therapists.data} /> : null}
    </Section>
  );
}
