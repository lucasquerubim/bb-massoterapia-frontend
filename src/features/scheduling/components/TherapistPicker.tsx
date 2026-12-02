import { Pressable, Text, View } from "react-native";
import { Skeleton } from "@/components/ui";
import { cn } from "@/lib/cn";
import { useSchedulingTherapists } from "../hooks/use-scheduling-therapists";

/*
 * Escolha do profissional (avatar de iniciais: a API publicada não tem foto). "Sem preferência" vem marcado: é o caminho mais curto e o que a agenda
 * automática atende hoje — as vagas que ela cria não têm profissional definido (migration 003).
 *
 * Quando a vaga escolhida não é de ninguém, a escolha fica como preferência e quem atende é
 * confirmado pela administração; a tela diz isso em vez de prometer o que a API não garante.
 */
export function TherapistPicker({
  value,
  onChange,
}: {
  value: string | null;
  onChange: (therapistId: string | null) => void;
}) {
  const { data, isLoading, error } = useSchedulingTherapists();

  // Sem profissionais cadastrados (ou falha ao buscar): a tela segue sem a seção.
  if (error || (!isLoading && (!data || data.length === 0))) return null;

  return (
    <View className="mb-7">
      <Text accessibilityRole="header" className="mb-4 text-h3 font-semibold text-ink">
        Escolha o massoterapeuta
      </Text>

      {isLoading ? (
        <View accessibilityElementsHidden className="gap-2.5">
          <Skeleton className="w-[80%]" />
          <Skeleton className="w-[60%]" />
        </View>
      ) : null}

      {data?.map((t) => {
        const ativo = t.id === value;
        return (
          <Pressable
            key={t.id}
            accessibilityRole="button"
            accessibilityState={{ selected: ativo }}
            accessibilityLabel={`${t.name}, ${t.specialty}`}
            onPress={() => onChange(ativo ? null : t.id)}
            className={cn(
              "mb-3 flex-row items-center gap-3.5 rounded-md border p-3.5",
              ativo ? "border-brand-blue bg-blue-soft" : "border-border bg-surface",
            )}
          >
            <View className="size-12 items-center justify-center rounded-full bg-blue-soft">
              <Text className="text-[15px] font-bold text-brand-blue">{t.initials}</Text>
            </View>
            <View className="flex-1">
              <Text className={cn("text-body font-semibold", ativo ? "text-brand-blue" : "text-ink")}>{t.name}</Text>
              <Text className="text-body-sm text-ink-secondary">{t.specialty}</Text>
            </View>
          </Pressable>
        );
      })}

      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected: value === null }}
        onPress={() => onChange(null)}
        className={cn(
          "rounded-md border p-3.5",
          value === null ? "border-brand-blue bg-blue-soft" : "border-border bg-surface",
        )}
      >
        <Text className={cn("text-body font-semibold", value === null ? "text-brand-blue" : "text-ink")}>
          Sem preferência
        </Text>
        <Text className="text-body-sm text-ink-secondary">A administração define quem atende.</Text>
      </Pressable>
    </View>
  );
}
