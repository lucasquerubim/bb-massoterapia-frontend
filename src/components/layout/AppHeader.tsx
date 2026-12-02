import type { ReactNode } from "react";
import { ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BrandMark } from "./BrandMark";
import { NavLink } from "./NavLink";
import { UserMenu } from "./UserMenu";
import { YellowStrip } from "./YellowStrip";

/*
 * Header do design: faixa amarela 6px + barra branca (min 72px, borda inferior) com marca à esquerda,
 * navegação e avatar à direita.
 *
 * Diferença em relação à web: no celular os 3 itens de navegação não cabem ao lado da marca, então a
 * navegação desce para uma segunda linha rolável na horizontal. Na web o mesmo problema era resolvido
 * com `flex-wrap` (DD-008) — é o mesmo reflow, adaptado ao alvo. A faixa amarela respeita a área segura
 * do topo (notch), que não existe no navegador.
 */
type NavItem = { href: string; label: string };

const COLABORADOR_NAV: NavItem[] = [
  { href: "/", label: "Início" },
  { href: "/chat", label: "Chat" },
  { href: "/historico", label: "Histórico" },
];

const ADMIN_NAV: NavItem[] = [
  { href: "/admin/agenda", label: "Agenda" },
  { href: "/admin/horarios", label: "Horários" },
  { href: "/admin/massoterapeutas", label: "Massoterapeutas" },
];

function Shell({ brandExtra, items }: { brandExtra?: ReactNode; items: NavItem[] }) {
  const insets = useSafeAreaInsets();

  return (
    <View style={{ paddingTop: insets.top }} className="bg-brand-yellow">
      <YellowStrip />
      <View className="border-b border-border bg-surface px-6 pb-2 pt-3">
        <View className="min-h-[48px] flex-row items-center justify-between gap-3">
          <View className="flex-row items-center gap-2.5">
            <BrandMark size={30} />
            <Text className="font-display text-[16px] font-semibold text-ink">EcoFit</Text>
            {brandExtra}
          </View>
          <UserMenu />
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerClassName="flex-row items-center gap-6 pr-6"
        >
          {items.map((item) => (
            <NavLink key={item.href} href={item.href}>
              {item.label}
            </NavLink>
          ))}
        </ScrollView>
      </View>
    </View>
  );
}

export function ColaboradorHeader() {
  return <Shell items={COLABORADOR_NAV} />;
}

export function AdminHeader() {
  return (
    <Shell
      items={ADMIN_NAV}
      brandExtra={
        <View className="rounded-sm bg-blue-soft px-2 py-[3px]">
          <Text className="text-[11px] font-bold text-brand-blue">ADMIN</Text>
        </View>
      }
    />
  );
}
