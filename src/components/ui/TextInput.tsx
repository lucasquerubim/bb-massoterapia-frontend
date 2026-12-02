import { useState } from "react";
import { TextInput as RNTextInput, type TextInputProps as RNTextInputProps } from "react-native";
import { cn } from "@/lib/cn";
import { controlClass } from "./Field";

/**
 * Campo de texto SEM rótulo visível (entrada do chat): mesmo visual dos campos do design (44px, borda,
 * radius 4, foco com borda azul). O nome acessível é obrigatório.
 */
type TextInputCompatProps = Omit<RNTextInputProps, "accessibilityLabel"> & { accessibilityLabel: string };

export function TextInput({ className, ...rest }: TextInputCompatProps) {
  const [focused, setFocused] = useState(false);
  return (
    <RNTextInput
      placeholderTextColor="#5f6368"
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      className={cn(controlClass, "h-11 px-3.5", focused ? "border-brand-blue border-2" : "border-border", className)}
      {...rest}
    />
  );
}
