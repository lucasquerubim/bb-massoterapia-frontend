import { useLocalSearchParams } from "expo-router";
import { EditSlotScreen } from "@/features/admin";
import { NotFoundState } from "@/components/layout";

export default function Route() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  if (typeof id !== "string" || !id) return <NotFoundState />;
  return <EditSlotScreen id={id} />;
}
