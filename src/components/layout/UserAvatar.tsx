import { Text, View } from "react-native";
import { useSession } from "@/features/auth";

/** Avatar circular de iniciais (34px, azul suave). Vazio até a sessão existir, mantendo o mesmo tamanho. */
export function UserAvatar() {
  const session = useSession();
  return (
    <View
      accessibilityLabel={session ? `Usuário: ${session.name}` : undefined}
      className="size-[34px] items-center justify-center rounded-full bg-blue-soft"
    >
      <Text className="text-body-sm font-bold text-brand-blue">{session?.initials ?? ""}</Text>
    </View>
  );
}
