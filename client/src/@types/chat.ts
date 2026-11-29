export type ChatMessage = {
  role: "assistant" | "user";
  text: string;
  checkoutUrl?: string;
  toolsType?: "deposit" | "transfer";
};

export type ChatResponse = {
  answer?: string;
  checkout_url?: string;
  tools_type?: "deposit" | "transfer";
};

export type ChatRequest = {
  message: string;
  amount?: number;
  pin?: string;
  username?: string;
};

export type ChatError = {
  message?: string;
  status?: number;
  data?: { detail?: string | { msg?: string }[] };
};
