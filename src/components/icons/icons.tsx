import type { ReactNode } from "react";
import Svg, { Circle, Line, Path, Polyline, Rect } from "react-native-svg";

/*
 * Ícones de linha do design (DESIGN_ASSETS.md): stroke 2px, round, sem fill. Geometria idêntica à da web,
 * desenhada com `react-native-svg`. No RN não existe `currentColor`, então a cor é uma prop (`color`),
 * com o azul de marca como padrão — é a única cor em que o design usa estes ícones.
 */
type IconProps = { size?: number; color?: string };

const BRAND_BLUE = "#465fff";

function Base({ size = 20, color = BRAND_BLUE, children }: IconProps & { children: ReactNode }) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </Svg>
  );
}

/** Calendário — atalho "Novo agendamento". */
export function CalendarIcon(props: IconProps) {
  return (
    <Base {...props}>
      <Rect x="3" y="4" width="18" height="18" rx="3" />
      <Line x1="16" y1="2" x2="16" y2="6" />
      <Line x1="8" y1="2" x2="8" y2="6" />
      <Line x1="3" y1="10" x2="21" y2="10" />
      <Line x1="8" y1="15" x2="10" y2="15" />
      <Line x1="14" y1="15" x2="16" y2="15" />
    </Base>
  );
}

/** Robô — atalho "Falar com o assistente". */
export function RobotIcon(props: IconProps) {
  return (
    <Base {...props}>
      <Rect x="3" y="7" width="18" height="12" rx="3" />
      <Line x1="12" y1="7" x2="12" y2="3" />
      <Circle cx="12" cy="2" r="1" />
      <Line x1="8" y1="13" x2="8" y2="13.5" />
      <Line x1="16" y1="13" x2="16" y2="13.5" />
      <Line x1="9" y1="19" x2="9" y2="21" />
      <Line x1="15" y1="19" x2="15" y2="21" />
    </Base>
  );
}

/** Relógio — atalho "Histórico de sessões". */
export function ClockIcon(props: IconProps) {
  return (
    <Base {...props}>
      <Circle cx="12" cy="13" r="8" />
      <Polyline points="12 9 12 13 15 15" />
      <Path d="M9 3h6" />
    </Base>
  );
}

/**
 * Avatar do assistente. `full` (22px, header do chat) inclui as laterais;
 * `compact` (16px, mensagens) não. Olhos preenchidos, como no design.
 */
export function AssistantIcon({ variant = "full", color = BRAND_BLUE, size }: IconProps & { variant?: "full" | "compact" }) {
  return (
    <Base size={size ?? (variant === "full" ? 22 : 16)} color={color}>
      <Rect x="4" y="8" width="16" height="12" rx="3" />
      <Line x1="12" y1="8" x2="12" y2="4" />
      <Circle cx="12" cy="3" r="1" />
      <Circle cx="9" cy="14" r="1.2" fill={color} stroke="none" />
      <Circle cx="15" cy="14" r="1.2" fill={color} stroke="none" />
      {variant === "full" ? (
        <>
          <Line x1="2" y1="13" x2="4" y2="13" />
          <Line x1="20" y1="13" x2="22" y2="13" />
        </>
      ) : null}
    </Base>
  );
}

/** Check da confirmação (handoff §04): traço simples dentro do círculo verde-azulado do design. */
export function CheckIcon({ size = 28, color = "#ffffff" }: IconProps) {
  return (
    <Base size={size} color={color}>
      <Polyline points="20 6 9 17 4 12" />
    </Base>
  );
}

/** Enviar — botão da entrada do chat. */
export function SendIcon(props: IconProps) {
  return (
    <Base {...props}>
      <Line x1="22" y1="2" x2="11" y2="13" />
      <Path d="M22 2 15 22l-4-9-9-4Z" />
    </Base>
  );
}
