import DateTimePicker from "@react-native-community/datetimepicker";
import { useState } from "react";
import { Platform, Pressable, Text, View } from "react-native";
import { cn } from "@/lib/cn";
import { formatLongDate } from "@/lib/dates";

/*
 * Campos de data e hora. Na web eram `<input type="date">` e `<input type="time">`, que o navegador
 * resolve sozinho; no React Native não existe equivalente, então o campo abre o seletor NATIVO do
 * sistema (`@react-native-community/datetimepicker`) e mantém o visual do campo do design.
 *
 * O valor trocado com o formulário continua sendo string, no mesmo formato que a API espera:
 * "YYYY-MM-DD" para data e "HH:mm" para hora. Nenhuma regra de agenda vive aqui.
 */
const pad = (n: number) => String(n).padStart(2, "0");

const toISODate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const toHHmm = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;

function parseDate(value: string): Date {
  const [y, m, d] = value.split("-").map(Number);
  return y && m && d ? new Date(y, m - 1, d) : new Date();
}

function parseTime(value: string): Date {
  const [h, m] = value.split(":").map(Number);
  const base = new Date();
  base.setHours(h ?? 9, m ?? 0, 0, 0);
  return base;
}

type FieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  placeholder?: string;
  className?: string;
  /** Limites do seletor de data. O back-end só mantém a agenda numa janela de 31 dias. */
  minimumDate?: Date;
  maximumDate?: Date;
};

function Shell({
  label,
  error,
  display,
  empty,
  onPress,
  open,
}: {
  label: string;
  error?: string;
  display: string;
  empty: boolean;
  onPress: () => void;
  open: boolean;
}) {
  return (
    <View className="gap-1.5">
      <Text className="text-label font-semibold uppercase text-ink">{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityValue={{ text: empty ? "vazio" : display }}
        onPress={onPress}
        className={cn(
          "h-11 w-full justify-center rounded-sm border bg-surface px-3.5",
          open ? "border-2 border-brand-blue" : error ? "border-error-border" : "border-border",
        )}
      >
        <Text className={cn("text-body", empty ? "text-ink-secondary" : "text-ink")}>{display}</Text>
      </Pressable>
      {error ? (
        <Text accessibilityLiveRegion="polite" className="text-body-sm text-error-text">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

export function DateField({
  label, value, onChange, error, placeholder = "Escolher data", minimumDate, maximumDate,
}: FieldProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Shell
        label={label}
        error={error}
        open={open}
        empty={!value}
        display={value ? formatLongDate(value) : placeholder}
        onPress={() => setOpen(true)}
      />
      {open ? (
        <DateTimePicker
          mode="date"
          value={parseDate(value)}
          minimumDate={minimumDate}
          maximumDate={maximumDate}
          // No Android o seletor é um diálogo que se fecha sozinho; no iOS fica embutido.
          display={Platform.OS === "ios" ? "inline" : "default"}
          onChange={(event, picked) => {
            if (Platform.OS === "android") setOpen(false);
            if (event.type === "set" && picked) onChange(toISODate(picked));
          }}
        />
      ) : null}
    </>
  );
}

export function TimeField({ label, value, onChange, error, placeholder = "Escolher horário" }: FieldProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Shell
        label={label}
        error={error}
        open={open}
        empty={!value}
        display={value || placeholder}
        onPress={() => setOpen(true)}
      />
      {open ? (
        <DateTimePicker
          mode="time"
          is24Hour
          value={parseTime(value)}
          display={Platform.OS === "ios" ? "spinner" : "default"}
          onChange={(event, picked) => {
            if (Platform.OS === "android") setOpen(false);
            if (event.type === "set" && picked) onChange(toHHmm(picked));
          }}
        />
      ) : null}
    </>
  );
}
