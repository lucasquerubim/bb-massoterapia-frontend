import { Pressable, Text, View } from "react-native";
import { DateChooser } from "./DateChooser";
import { Banner, Button, Skeleton } from "@/components/ui";
import { cn } from "@/lib/cn";
import { formatLongDate } from "@/lib/dates";
import { getUserMessage } from "@/lib/errors";
import { pluralize } from "@/lib/plural";

/*
 * Grades de data e horário do design (Agendamento e Remarcação; só os títulos mudam).
 *  - Data: calendário do mês (`DateChooser`), com campo para digitar a data. Substituiu a fileira de
 *    4 dias do protótipo, que não alcançava datas fora da janela curta do back-end.
 *  - Horário: chip padding 12/0, radius 4, 14/600. Selecionado: fundo azul, texto branco.
 *
 * Diferença em relação à web: a grade `auto-fit minmax(90px,1fr)` do CSS não existe no RN. Aqui é
 * `flex-wrap` com largura fixa por item (~1/4 da linha em 375px), que dá o mesmo resultado visual.
 * A11y: cada item é um botão com estado `selected`; o nome de cada data começa pelo texto visível
 * ("QUA 30, Quarta-feira…", Label in Name); a contagem é anunciada numa região viva.
 */
type SlotPickerProps = {
  /** Datas da janela curta do back-end. Mantida para quem já passa a prop; o calendário manda. */
  dates?: string[];
  date: string | null;
  onDateChange: (date: string) => void;
  times: string[] | undefined;
  timesLoading: boolean;
  timesError?: unknown;
  onRetryTimes?: () => void;
  time: string | null;
  /** O horário escolhido foi removido ao trocar a data (anunciado a leitores de tela). */
  timeCleared?: boolean;
  onTimeChange: (time: string) => void;
  dateHeading: string;
  timeHeading: string;
  /** Primeira data aceita pela regra de intervalo entre sessões. */
  minDate?: string;
};

function liveMessage(p: Pick<SlotPickerProps, "times" | "timesLoading" | "date" | "timeCleared">): string {
  if (p.timesLoading) return "Carregando horários";
  if (!p.times || !p.date) return "";
  const count = pluralize(p.times.length, "horário disponível", "horários disponíveis");
  return `${p.timeCleared ? "Horário removido. Escolha um novo horário. " : ""}${count} em ${formatLongDate(p.date)}`;
}

export function SlotPicker(props: SlotPickerProps) {
  const { date, onDateChange, times, timesLoading, timesError, onRetryTimes, time, onTimeChange } = props;
  const { dateHeading, timeHeading } = props;

  return (
    <View>
      <DateChooser value={date} onChange={onDateChange} heading={dateHeading} minDate={props.minDate} />

      <Text accessibilityRole="header" className="mb-4 text-h3 font-semibold text-ink">
        {timeHeading}
      </Text>
      <View accessibilityLiveRegion="polite" accessibilityLabel={liveMessage(props)} className="h-0" />

      <View className="mb-7">
        {timesLoading ? (
          <View accessibilityElementsHidden className="gap-2.5">
            <Skeleton className="w-[70%]" />
            <Skeleton className="w-[90%]" />
            <Skeleton className="w-[50%]" />
          </View>
        ) : null}

        {timesError != null ? (
          <Banner
            variant="error"
            action={
              onRetryTimes ? (
                <Button variant="secondary" size="sm" onPress={onRetryTimes}>
                  Tentar novamente
                </Button>
              ) : undefined
            }
          >
            {getUserMessage(timesError)}
          </Banner>
        ) : null}

        {/* Sem horários na data: visual A DEFINIR no design; texto neutro. */}
        {times && times.length === 0 ? (
          <Text className="text-body text-ink-secondary">Sem horários disponíveis nesta data.</Text>
        ) : null}

        {times && times.length > 0 ? (
          <View accessibilityLabel={timeHeading} className="flex-row flex-wrap gap-3">
            {times.map((t) => {
              const active = t === time;
              return (
                <Pressable
                  key={t}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  onPress={() => onTimeChange(t)}
                  className={cn(
                    "min-w-[72px] grow basis-[22%] items-center rounded-sm border py-3",
                    active ? "border-brand-blue bg-brand-blue" : "border-border bg-surface",
                  )}
                >
                  <Text className={cn("text-body font-semibold", active ? "text-surface" : "text-ink")}>{t}</Text>
                </Pressable>
              );
            })}
          </View>
        ) : null}
      </View>
    </View>
  );
}
