import { useState } from "react";
import {
  Modal,
  Pressable,
  Text,
  TextInput as RNTextInput,
  View,
  type TextInputProps as RNTextInputProps,
} from "react-native";
import { cn } from "@/lib/cn";

/*
 * Campos do design: fundo branco, borda #E2E3E7, radius 4px. Input 44px; Textarea min 80px.
 * Foco (definido no handoff): borda azul + halo azul suave — no RN o halo é feito com uma borda de 2px
 * na cor `blue-soft` em volta, já que não existe box-shadow.
 * Estado de erro: A DEFINIR no design — só borda `error-border` + mensagem em `error-text`.
 */
export const controlClass = "w-full rounded-sm border bg-surface text-body text-ink";

type ShellProps = {
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
  /** Rótulo em caixa alta (estilo dos formulários de login). */
  uppercase?: boolean;
  /** Rótulo no estilo de título de seção do card (15px/600). */
  section?: boolean;
};

function FieldShell({ label, hint, error, children, uppercase, section }: ShellProps) {
  return (
    <View className={section ? "gap-2.5" : "gap-1.5"}>
      <Text className={cn(section ? "text-h3" : "text-label", "font-semibold text-ink")}>
        {uppercase ? label.toUpperCase() : label}
      </Text>
      {children}
      {hint && !error ? <Text className="text-body-sm text-ink-secondary">{hint}</Text> : null}
      {error ? (
        <Text accessibilityLiveRegion="polite" className="text-body-sm text-error-text">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

/** Borda do controle conforme foco e erro. Foco vence erro, como na web. */
function borderFor(focused: boolean, error?: string): string {
  if (focused) return "border-brand-blue border-2";
  if (error) return "border-error-border";
  return "border-border";
}

type BaseProps = {
  label: string;
  hint?: string;
  error?: string;
  uppercaseLabel?: boolean;
  sectionLabel?: boolean;
  className?: string;
};

export function Input({
  label, hint, error, uppercaseLabel, sectionLabel, className, ...rest
}: BaseProps & RNTextInputProps) {
  const [focused, setFocused] = useState(false);
  return (
    <FieldShell label={label} hint={hint} error={error} uppercase={uppercaseLabel} section={sectionLabel}>
      <RNTextInput
        accessibilityLabel={uppercaseLabel ? label.toUpperCase() : label}
        placeholderTextColor="#5f6368"
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        className={cn(controlClass, "h-11 px-3.5", borderFor(focused, error), className)}
        {...rest}
      />
    </FieldShell>
  );
}

export function Textarea({
  label, hint, error, uppercaseLabel, sectionLabel, className, ...rest
}: BaseProps & RNTextInputProps) {
  const [focused, setFocused] = useState(false);
  return (
    <FieldShell label={label} hint={hint} error={error} uppercase={uppercaseLabel} section={sectionLabel}>
      <RNTextInput
        multiline
        textAlignVertical="top"
        accessibilityLabel={label}
        placeholderTextColor="#5f6368"
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        className={cn(controlClass, "min-h-20 px-3.5 py-3", borderFor(focused, error), className)}
        {...rest}
      />
    </FieldShell>
  );
}

export type SelectOption = { value: string; label: string };

/*
 * Select: no React Native não existe `<select>`. Aqui o controle abre uma folha com as opções —
 * é o padrão nativo esperado em formulário de celular, e mantém o visual do campo do design.
 */
export function Select({
  label, hint, error, uppercaseLabel, sectionLabel, className,
  options, value, onChange, placeholder = "Selecione",
}: BaseProps & {
  options: SelectOption[];
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const selected = options.find((o) => o.value === value);

  return (
    <FieldShell label={label} hint={hint} error={error} uppercase={uppercaseLabel} section={sectionLabel}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityValue={{ text: selected?.label ?? placeholder }}
        onPress={() => setOpen(true)}
        className={cn(controlClass, "h-11 flex-row items-center justify-between px-3.5", borderFor(open, error), className)}
      >
        <Text className={cn("text-body", selected ? "text-ink" : "text-ink-secondary")}>
          {selected?.label ?? placeholder}
        </Text>
        <Text aria-hidden className="text-body text-ink-secondary">
          ▾
        </Text>
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable className="flex-1 justify-end bg-black/30" onPress={() => setOpen(false)}>
          <View className="rounded-t-md border-t border-border bg-surface pb-8 pt-2">
            <Text className="px-6 py-3 text-label font-semibold text-ink-secondary">
              {label.toUpperCase()}
            </Text>
            {options.map((option) => (
              <Pressable
                key={option.value}
                accessibilityRole="button"
                accessibilityState={{ selected: option.value === value }}
                onPress={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
                className="min-h-11 justify-center border-t border-border px-6 py-3"
              >
                <Text
                  className={cn(
                    "text-body",
                    option.value === value ? "font-semibold text-brand-blue" : "text-ink",
                  )}
                >
                  {option.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>
    </FieldShell>
  );
}
