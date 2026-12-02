import { useLocalSearchParams } from "expo-router";
import { CancelScreen } from "@/features/appointments";

/** O id do agendamento vem na rota (`?id=`), como na web: a tela recarrega o dado pelo serviço. */
export default function Route() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  return <CancelScreen id={typeof id === "string" ? id : undefined} />;
}
