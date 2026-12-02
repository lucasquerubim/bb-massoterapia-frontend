import { Pressable, Text, type PressableProps } from "react-native";
import { cn } from "@/lib/cn";

/*
 * Botão do design (DESIGN_HANDOFF §05, DD-004 + protótipo). Mesmas variantes e alturas da versão web:
 *  - primary: fundo amarelo + texto azul (sempre);
 *  - secondary: fundo azul suave + texto azul;
 *  - outline: borda #E2E3E7 + texto secundário (ações neutras);
 *  - link: sem fundo, texto azul, peso 600.
 * Tamanhos: sm 36 · md 44 · lg 46 · xl 48. Todos ≥ 44 de alvo de toque, exceto `sm` (36), que no design
 * aparece só dentro de cards, acompanhado de texto.
 *
 * `disabled` no RN já bloqueia o toque; a opacidade é o estado neutro (hover/active/disabled são
 * A DEFINIR no design, como na web).
 */
type Variant = "primary" | "secondary" | "outline" | "link";
type Size = "sm" | "md" | "lg" | "xl";

const boxes: Record<Variant, string> = {
  primary: "bg-brand-yellow",
  secondary: "bg-blue-soft",
  outline: "border border-border",
  link: "bg-transparent",
};

const labels: Record<Variant, string> = {
  primary: "text-brand-blue font-bold",
  secondary: "text-brand-blue font-bold",
  outline: "text-ink-secondary font-bold",
  link: "text-brand-blue font-semibold",
};

const heights: Record<Size, string> = { sm: "h-9", md: "h-11", lg: "h-[46px]", xl: "h-12" };

const paddings = (variant: Variant, size: Size): string => {
  if (variant === "link" || variant === "outline") return size === "sm" ? "px-4" : "px-5";
  return { sm: "px-4", md: "px-[22px]", lg: "px-[26px]", xl: "px-[26px]" }[size];
};

export type ButtonProps = Omit<PressableProps, "children" | "style"> & {
  variant?: Variant;
  size?: Size;
  className?: string;
  textClassName?: string;
  children: string;
  /** Ocupa a largura disponível (login, cards). */
  block?: boolean;
};

export function Button({
  variant = "primary",
  size = "md",
  className,
  textClassName,
  children,
  block,
  disabled,
  ...rest
}: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: Boolean(disabled) }}
      disabled={disabled}
      className={cn(
        "flex-row items-center justify-center rounded-sm",
        boxes[variant],
        heights[size],
        paddings(variant, size),
        block ? "self-stretch" : "self-start",
        disabled && "opacity-50",
        className,
      )}
      {...rest}
    >
      <Text
        className={cn(
          size === "sm" ? "text-label" : "text-button",
          labels[variant],
          textClassName,
        )}
        // Caixa alta aplicada pelo componente, como na web.
        numberOfLines={1}
      >
        {children.toUpperCase()}
      </Text>
    </Pressable>
  );
}
