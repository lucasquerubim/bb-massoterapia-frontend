import { useMemo, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Banner, Button, Skeleton } from "@/components/ui";
import { addDays, now, toISODate } from "@/lib/clock";
import { cn } from "@/lib/cn";
import { formatLongDate, parseISODate } from "@/lib/dates";
import { getUserMessage } from "@/lib/errors";
import { useMonthAvailability } from "../hooks/use-month-availability";

/*
 * Escolha da data: calendário do mês.
 *
 * Por que calendário, e não só a fileira de próximos dias: entre duas sessões do mesmo colaborador há
 * um intervalo mínimo, então a próxima data possível costuma cair fora da janela curta que
 * `getBookableDates` oferece. Sem um calendário (ou a digitação) essa data é inalcançável pela tela.
 *
 * O dia só fica habilitado se tiver vaga livre — a consulta é por mês, uma chamada por mês visitado.
 * O calendário mostra a vaga; quem decide se a data é permitida continua sendo o back-end, no
 * POST /agendamentos (um 409 vira Banner na tela que usa este componente).
 */

const DIAS_SEMANA = ["D", "S", "T", "Q", "Q", "S", "S"];

function mesDe(iso: string): string {
  return iso.slice(0, 7);
}

function nomeDoMes(month: string): string {
  const [ano, mes] = month.split("-").map(Number);
  const data = new Date(ano ?? 1970, (mes ?? 1) - 1, 1);
  const nome = new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric" }).format(data);
  return nome.charAt(0).toUpperCase() + nome.slice(1);
}

function deslocarMes(month: string, passo: number): string {
  const [ano, mes] = month.split("-").map(Number);
  const data = new Date(ano ?? 1970, (mes ?? 1) - 1 + passo, 1);
  return toISODate(data).slice(0, 7);
}

/** Células do mês: `null` preenche os dias antes do primeiro, para alinhar as colunas. */
function celulas(month: string): (string | null)[] {
  const [ano, mes] = month.split("-").map(Number);
  const primeiro = new Date(ano ?? 1970, (mes ?? 1) - 1, 1);
  const total = new Date(ano ?? 1970, mes ?? 1, 0).getDate();
  const vazias = Array.from({ length: primeiro.getDay() }, () => null);
  const dias = Array.from({ length: total }, (_, i) => toISODate(new Date(ano ?? 1970, (mes ?? 1) - 1, i + 1)));
  return [...vazias, ...dias];
}

type DateChooserProps = {
  value: string | null;
  onChange: (date: string) => void;
  heading: string;
  /** Primeira data aceita ("YYYY-MM-DD"). Antes dela o dia aparece bloqueado (regra de 15 dias). */
  minDate?: string;
};

export function DateChooser({ value, onChange, heading, minDate }: DateChooserProps) {
  const hoje = toISODate(now());
  // Abre no mês da primeira data possível: com a regra de 15 dias ela pode estar semanas à frente.
  const [mes, setMes] = useState(() => mesDe(value ?? (minDate && minDate > hoje ? minDate : hoje)));
  const disponiveis = useMonthAvailability(mes);

  const comVaga = useMemo(() => new Set(disponiveis.data ?? []), [disponiveis.data]);
  const grade = useMemo(() => celulas(mes), [mes]);

  return (
    <View className="mb-7">
      <Text accessibilityRole="header" className="mb-4 text-h3 font-semibold text-ink">
        {heading}
      </Text>

      <View className="mb-3 flex-row items-center justify-between">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Mês anterior"
          onPress={() => setMes(deslocarMes(mes, -1))}
          hitSlop={8}
          className="size-9 items-center justify-center rounded-sm border border-border"
        >
          <Text className="text-body font-bold text-ink">‹</Text>
        </Pressable>
        <Text accessibilityLiveRegion="polite" className="text-body font-semibold text-ink">
          {nomeDoMes(mes)}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Próximo mês"
          onPress={() => setMes(deslocarMes(mes, 1))}
          hitSlop={8}
          className="size-9 items-center justify-center rounded-sm border border-border"
        >
          <Text className="text-body font-bold text-ink">›</Text>
        </Pressable>
      </View>

      <View className="mb-1 flex-row">
        {DIAS_SEMANA.map((dia, i) => (
          <View key={`${dia}-${i}`} className="flex-1 items-center py-1">
            <Text className="text-[11px] font-bold text-ink-secondary">{dia}</Text>
          </View>
        ))}
      </View>

      {disponiveis.isLoading ? (
        <View accessibilityElementsHidden className="gap-2.5 py-2">
          <Skeleton />
          <Skeleton />
          <Skeleton className="w-[60%]" />
        </View>
      ) : null}

      {disponiveis.error ? (
        <Banner
          variant="error"
          className="mb-3"
          action={
            <Button variant="secondary" size="sm" onPress={() => void disponiveis.refetch()}>
              Tentar novamente
            </Button>
          }
        >
          {getUserMessage(disponiveis.error)}
        </Banner>
      ) : null}

      {!disponiveis.isLoading ? (
        <View className="flex-row flex-wrap">
          {grade.map((iso, i) => {
            if (iso === null) return <View key={`vazio-${i}`} className="h-11 basis-[14.28%]" />;
            const cedoDemais = minDate !== undefined && iso < minDate;
            const livre = comVaga.has(iso) && !cedoDemais;
            const ativo = iso === value;
            return (
              <View key={iso} className="basis-[14.28%] p-0.5">
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected: ativo, disabled: !livre }}
                  accessibilityLabel={`${formatLongDate(iso)}${
                    livre ? "" : cedoDemais ? ", bloqueado pelo intervalo de 15 dias" : ", bloqueado, sem vaga"
                  }`}
                  disabled={!livre}
                  onPress={() => onChange(iso)}
                  className={cn(
                    "h-10 items-center justify-center rounded-sm border",
                    ativo
                      ? "border-brand-blue bg-brand-blue"
                      : livre
                        ? "border-border bg-surface"
                        : "border-border bg-background",
                  )}
                >
                  <Text
                    className={cn(
                      "text-body-sm",
                      ativo
                        ? "font-bold text-surface"
                        : livre
                          ? "font-semibold text-ink"
                          : "text-ink-secondary line-through",
                    )}
                  >
                    {parseISODate(iso).getDate()}
                  </Text>
                </Pressable>
              </View>
            );
          })}
        </View>
      ) : null}

      {!disponiveis.isLoading && comVaga.size === 0 && !disponiveis.error ? (
        <Text className="mt-2 text-body-sm text-ink-secondary">
          Nenhuma vaga neste mês. Use ‹ › para ver outro mês.
        </Text>
      ) : null}

      {/* Legenda: o dia riscado é bloqueado (sem vaga, feriado ou bloqueio da administração). */}
      <View className="mt-3 flex-row items-center gap-4">
        <View className="flex-row items-center gap-1.5">
          <View className="size-4 rounded-sm border border-border bg-surface" />
          <Text className="text-label text-ink-secondary">Livre</Text>
        </View>
        <View className="flex-row items-center gap-1.5">
          <View className="size-4 items-center justify-center rounded-sm border border-border bg-background">
            <Text className="text-[9px] text-ink-secondary line-through">0</Text>
          </View>
          <Text className="text-label text-ink-secondary">Bloqueado</Text>
        </View>
        <View className="flex-row items-center gap-1.5">
          <View className="size-4 rounded-sm bg-brand-blue" />
          <Text className="text-label text-ink-secondary">Escolhido</Text>
        </View>
      </View>

      {value ? (
        <Text className="mt-3 text-body-sm text-ink-secondary">Data escolhida: {formatLongDate(value)}</Text>
      ) : null}

      {/* Atalho para quem só quer "o quanto antes" sem navegar pelo calendário. */}
      <View className="mt-3 flex-row gap-3">
        <Button variant="link" size="sm" onPress={() => setMes(mesDe(minDate && minDate > hoje ? minDate : hoje))}>
          {minDate && minDate > hoje ? "Primeira data possível" : "Mês atual"}
        </Button>
        <Button variant="link" size="sm" onPress={() => setMes(mesDe(toISODate(addDays(now(), 30))))}>
          Daqui a 30 dias
        </Button>
      </View>
    </View>
  );
}
