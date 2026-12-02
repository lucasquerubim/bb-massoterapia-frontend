import { apiChatService } from "./api-chat-service";
import type { ChatService } from "./chat-service";

export const chatService: ChatService = apiChatService;
export type { ChatService };
