import { useEffect, useRef, useState, type FormEvent } from "react";
import { FiChevronDown, FiMessageCircle, FiSend, FiX } from "react-icons/fi";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../../api/auth";
import type {
  ChatMessage,
  ChatRequest,
  ChatResponse,
  ChatError,
} from "../../@types/chat";
import { getChatError } from "../../utils/getChatError";

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [message, setMessage] = useState("");
  const [amount, setAmount] = useState("");
  const [pin, setPin] = useState("");
  const [recipient, setRecipient] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "assistant", text: "" },
  ]);

  const messagesEnd = useRef<HTMLDivElement>(null);

  const queryClient = useQueryClient();

  const chatMutation = useMutation<ChatResponse, ChatError, ChatRequest>({
    mutationKey: ["chat"],
    mutationFn: async (payload) => {
      const { data } = await api.post<ChatResponse>("/chats/", payload);
      return data;
    },
    onSuccess: (data) => {
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          text: data.answer?.trim() || "I could not generate a response.",
          checkoutUrl: data.checkout_url ?? undefined,
          toolsType: data.tools_type,
        },
      ]);

      if (data.tools_type === "transfer") {
        void queryClient.invalidateQueries({ queryKey: ["account"] });
        void queryClient.invalidateQueries({ queryKey: ["transaction"] });
      }
    },
    onError: (error) => {
      setMessages((current) => [
        ...current,
        { role: "assistant", text: getChatError(error) },
      ]);
    },
  });

  useEffect(() => {
    messagesEnd.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  const hasTransactionDetails = Number(amount) > 0 && /^\d{4}$/.test(pin);

  const sendMessage = (event: FormEvent) => {
    event.preventDefault();
    const text = message.trim();
    if (!text || chatMutation.isPending) return;

    setMessages((current) => [...current, { role: "user", text }]);
    setMessage("");

    const payload: ChatRequest = { message: text };

    // Only include transaction details when provided
    if (hasTransactionDetails) {
      payload.amount = Number(amount);
      payload.pin = pin;
    }
    if (recipient.trim()) payload.username = recipient.trim();

    chatMutation.mutate(payload);
  };

  return (
    <div className={`chatbot${open ? " chatbot--open" : ""}`}>
      {open && (
        <section className="chatbot__panel" aria-label="Wallet chatbot">
          <header className="chatbot__header">
            <div>
              <span className="chatbot__status" aria-hidden="true" />
              <strong>Wallet assistant</strong>
            </div>
            <button
              type="button"
              className="chatbot__close"
              onClick={() => setOpen(false)}
              aria-label="Close chatbot"
            >
              <FiX />
            </button>
          </header>

          <div className="chatbot__messages" aria-live="polite">
            {messages.map((item, index) => (
              <div
                key={`${item.role}-${index}`}
                className={`chatbot__message chatbot__message--${item.role}`}
              >
                <p>{item.text}</p>
                {item.toolsType && (
                  <span
                    className={`chatbot__type chatbot__type--${item.toolsType}`}
                  >
                    {item.toolsType === "deposit" ? "Deposit" : "Transfer"}
                  </span>
                )}
                {item.checkoutUrl && (
                  <button
                    type="button"
                    className="chatbot__checkout"
                    onClick={() => window.location.assign(item.checkoutUrl!)}
                  >
                    Continue to checkout
                  </button>
                )}
              </div>
            ))}
            {chatMutation.isPending && (
              <div className="chatbot__message chatbot__message--assistant chatbot__typing">
                <span />
                <span />
                <span />
              </div>
            )}
            <div ref={messagesEnd} />
          </div>

          <form className="chatbot__form" onSubmit={sendMessage}>
            <button
              type="button"
              className={`chatbot__details${
                showDetails ? " chatbot__details--open" : ""
              }`}
              onClick={() => setShowDetails((current) => !current)}
              aria-expanded={showDetails}
              aria-label="Transaction details"
            >
              <FiChevronDown />
            </button>
            {showDetails && (
              <div className="chatbot__details-form">
                <label>
                  Amount
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={amount}
                    onChange={(event) => setAmount(event.target.value)}
                    placeholder="0.00"
                  />
                </label>
                <label>
                  PIN
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    pattern="[0-9]{4}"
                    value={pin}
                    onChange={(event) =>
                      setPin(event.target.value.replace(/\D/g, "").slice(0, 4))
                    }
                    placeholder="4 digits"
                  />
                </label>
                <label>
                  Recipient
                  <input
                    value={recipient}
                    onChange={(event) => setRecipient(event.target.value)}
                    placeholder="@username"
                  />
                </label>
              </div>
            )}
            <div className="chatbot__input-row">
              <input
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Ask about your wallet..."
                aria-label="Chat message"
                maxLength={4000}
                disabled={chatMutation.isPending}
              />
              <button
                type="submit"
                className="chatbot__send"
                disabled={!message.trim() || chatMutation.isPending}
                aria-label="Send message"
              >
                <FiSend />
              </button>
            </div>
          </form>
        </section>
      )}

      {!open && (
        <button
          type="button"
          className="chatbot__launcher"
          onClick={() => setOpen(true)}
          aria-label="Open wallet chatbot"
        >
          <FiMessageCircle />
        </button>
      )}
    </div>
  );
}
