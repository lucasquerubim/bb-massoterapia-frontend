import { useQuery } from "@tanstack/react-query";
import { chatService } from "../services";

export function useChatConversation() {
  const query = useQuery({ queryKey: ["chat", "conversation"], queryFn: () => chatService.getConversation(), retry: false });
  return { data: query.data, isLoading: query.isPending, error: query.error, refetch: query.refetch };
}
