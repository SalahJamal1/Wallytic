import type { ChatError } from "../@types/chat";

export function getChatError(chatError: ChatError): string {
  const detail = chatError?.data?.detail;

  if (Array.isArray(detail)) {
    return detail[0]?.msg || "Please check the transaction details.";
  }

  if (typeof detail === "string") {
    return detail;
  }

  return chatError?.message || "Could not connect to the chatbot.";
}
