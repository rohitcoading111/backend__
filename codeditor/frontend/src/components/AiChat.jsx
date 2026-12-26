import { Send, Sparkles } from "lucide-react";
import { useState } from "react";
import { motion } from "motion/react";

const AiChat = ({ projectId, history = [] }) => {
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleChat = async () => {
    const trimmedMessage = message.trim();
    if (!trimmedMessage || isLoading) {
      return;
    }

    setMessage("");
    setIsLoading(true);
    setMessages((currentMessages) => [
      ...currentMessages,
      { role: "user", content: trimmedMessage },
      { role: "assistant", content: "" },
    ]);

    const updateAssistantMessage = (content) => {
      setMessages((currentMessages) =>
        currentMessages.map((currentMessage, index) =>
          index === currentMessages.length - 1
            ? { ...currentMessage, content }
            : currentMessage,
        ),
      );
    };

    try {
      const res = await fetch(
        `${import.meta.env.VITE_SERVER_URL}/api/ai/chat`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "text/event-stream",
          },
          credentials:"include",
          body: JSON.stringify({
            projectId,
            message: trimmedMessage,
            history: [...history, ...messages],
          }),
        },
      );

      if (!res.ok) {
        throw new Error(`AI request failed (${res.status})`);
      }

      if (!res.body) {
        throw new Error("AI streaming is not supported by this browser.");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      const processEvent = (eventText) => {
        let eventType = "message";
        const dataLines = [];

        for (const line of eventText.split(/\r?\n/)) {
          if (line.startsWith("event:")) {
            eventType = line.slice(6).trim();
          } else if (line.startsWith("data:")) {
            dataLines.push(line.slice(5).trim());
          }
        }

        if (dataLines.length === 0) {
          return;
        }

        const data = JSON.parse(dataLines.join("\n"));
        if (eventType === "message" && typeof data.content === "string") {
          updateAssistantMessage(data.content);
        } else if (eventType === "error") {
          throw new Error(data.message || "AI request failed.");
        }
      };

      try {
        while (true) {
          const { value, done } = await reader.read();
          if (done) {
            break;
          }

          buffer += decoder.decode(value, { stream: true });
          const events = buffer.split(/\r?\n\r?\n/);
          buffer = events.pop() || "";
          for (const eventText of events) {
            processEvent(eventText);
          }
        }

        buffer += decoder.decode();
        if (buffer.trim()) {
          processEvent(buffer);
        }
      } finally {
        reader.releaseLock();
      }
    } catch (error) {
      updateAssistantMessage(
        error instanceof Error ? error.message : "AI request failed.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-full flex w-80 shrink-0 flex-col border-l border-white/[0.06] bg-[#111113]/90 backdrop-blur-xl">
      <div className="flex h-10 shrink-0 items-center gap-2 border-b border-white/[0.06] px-3">
        <span className="text-xs font-semibold tracking-wider text-zinc-300">
          VertexAI Chat
        </span>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-3">
        {messages.length === 0 ? (
          <div className="mt-10 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/[0.06] bg-white/[0.02]">
              <Sparkles size={22} className="text-zinc-600" />
            </div>
            <p className="text-sm font-medium text-zinc-400">
              What do you want to build?
            </p>
            <p className="mt-1.5 text-xs text-zinc-600">
              Ask me to create or modify files.
            </p>
          </div>
        ) : (
          messages.map((chatMessage, index) => (
            <div
              key={`${chatMessage.role}-${index}`}
              className={`rounded-lg p-2 text-[13px] ${
                chatMessage.role === "user"
                  ? "ml-5 bg-sky-500/10 text-sky-100"
                  : "mr-3 bg-white/[0.04] text-zinc-300"
              }`}
            >
              <p className="mb-1 text-[10px] uppercase tracking-wider text-zinc-500">
                {chatMessage.role === "user" ? "You" : "AI"}
              </p>
              <p className="whitespace-pre-wrap">
                {chatMessage.content || (isLoading ? "Thinking..." : "")}
              </p>
            </div>
          ))
        )}
      </div>

      <div className="border-t border-white/[0.06] p-3">
        <div className="flex items-end gap-2 rounded-lg border border-white/[0.08] bg-white/[0.03] p-2 transition-colors focus-within:border-sky-400/40">
          <textarea
            onChange={(event) => setMessage(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                handleChat();
              }
            }}
            value={message}
            placeholder="Ask AI to build something..."
            rows={2}
            className="flex-1 resize-none bg-transparent text-[13px] text-zinc-200 outline-none placeholder:text-zinc-600"
          />
          <motion.button
            type="button"
            onClick={handleChat}
            disabled={isLoading || !message.trim()}
            aria-label="Send message"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-gradient-to-b from-sky-500 to-sky-600 text-white shadow-[0_1px_0_rgba(255,255,255,0.2)_inset] transition-opacity hover:from-sky-400 hover:to-sky-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Send size={14} />
          </motion.button>
        </div>
      </div>
    </div>
  );
};

export default AiChat;
