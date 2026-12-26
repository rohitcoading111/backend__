import {
  Bot,
  FileMinus,
  FilePen,
  FilePlus2,
  FolderPlus,
  Send,
  Sparkles,
  User,
  Loader2,
  Zap,
  Command,
} from "lucide-react";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";

const TOOL_META = {
  folder_created: {
    icon: FolderPlus,
    color: "text-sky-400",
    label: "Created folder",
  },
  file_created: {
    icon: FilePlus2,
    color: "text-emerald-400",
    label: "Created file",
  },
  file_updated: {
    icon: FilePen,
    color: "text-amber-400",
    label: "Updated file",
  },
  file_deleted: {
    icon: FileMinus,
    color: "text-red-400",
    label: "Deleted file",
  },
};

const ToolBadge = ({ toolType, detail }) => {
  const meta = TOOL_META[toolType];
  if (!meta) return null;

  const Icon = meta.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 6, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      className="flex justify-center py-1"
    >
      <div className="flex max-w-full items-center gap-2 rounded-lg border border-white/[0.07] bg-[#19191d] px-3 py-2 text-[11px]">
        <Icon size={13} className={meta.color} />

        <span className="text-zinc-400">{meta.label}</span>

        {detail && (
          <>
            <span className="text-zinc-700">/</span>
            <span className="max-w-[140px] truncate font-medium text-zinc-300">
              {detail}
            </span>
          </>
        )}
      </div>
    </motion.div>
  );
};

const AiChat = ({ projectId, history = [], reloadTree }) => {
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const onEvent = (toolType, data) => {
    const toolEvents = [
      "file_created",
      "file_updated",
      "file_deleted",
      "folder_created",
    ];

    if (toolEvents.includes(toolType)) {
      reloadTree();

      const targetName =
        data.file?.name ||
        data.folder?.name ||
        data.name ||
        data.path ||
        data.fileName ||
        "";

      setMessages((prev) => [
        ...prev,
        { role: "tool", toolType, detail: targetName },
      ]);

      return;
    }

    if (toolType === "message") {
      const content = data.content;
      if (!content) return;

      setMessages((p) => {
        let copy = [...p];
        let last = copy[copy.length - 1];

        if (last && last.role === "assistant") {
          copy[copy.length - 1] = { ...last, content };
        } else {
          copy.push({ role: "assistant", content });
        }

        return copy;
      });

      return;
    }

    if (toolType === "error") {
      throw new Error(data.message || "AI error");
    }
  };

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
            : currentMessage
        )
      );
    };

    try {
      history = messages;
      setMessage("");
      const res = await fetch(
        `${import.meta.env.VITE_SERVER_URL}/api/ai/chat`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "text/event-stream",
          },
          credentials: "include",
          body: JSON.stringify({
            projectId,
            message: trimmedMessage,
            history: [...history, ...messages],
          }),
        }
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

      try {
        while (true) {
          const { value, done } = await reader.read();

          if (done) break;

          buffer += decoder.decode(value, { stream: true });

          const events = buffer.split(/\r?\n\r?\n/);
          buffer = events.pop() || "";

          for (const eventText of events) {
            let eventType = "message";
            const dataLines = [];

            for (const line of eventText.split(/\r?\n/)) {
              if (line.startsWith("event:")) {
                eventType = line.slice(6).trim();
              } else if (line.startsWith("data:")) {
                dataLines.push(line.slice(5).trim());
              }
            }

            const dataText = dataLines.join("\n");

            if (!dataText) continue;

            let data;

            try {
              data = JSON.parse(dataText);
            } catch (error) {
              data = { content: dataText };
            }

            if (eventType === "message" && typeof data.content === "string") {
              updateAssistantMessage(data.content);
            } else if (eventType === "error") {
              throw new Error(data.message || "AI request failed.");
            }

            onEvent(eventType, data);
            setIsLoading(false);
          }
        }
      } finally {
        reader.releaseLock();
        setIsLoading(false);
      }
    } catch (error) {
      updateAssistantMessage(
        error instanceof Error ? error.message : "AI request failed."
      );
    } finally {
      setIsLoading(false);
    }
  };

return (
  <div className="flex h-full w-80 shrink-0 flex-col border-l border-white/[0.06] bg-[#111113]">

    {/* Header */}
    <div className="flex h-11 shrink-0 items-center gap-2 border-b border-white/[0.06] px-3">
      <Sparkles size={15} className="text-sky-400" />
      <span className="text-xs font-semibold text-zinc-200">
        VertexAI Chat
      </span>
    </div>

    {/* Messages */}
    <div className="flex-1 space-y-4 overflow-y-auto p-3">

      {messages.length === 0 && (
        <div className="mt-12 text-center">
          <Sparkles size={25} className="mx-auto mb-3 text-zinc-600" />
          <p className="text-sm font-medium text-zinc-300">
            What do you want to build?
          </p>
          <p className="mt-1 text-xs text-zinc-600">
            Ask AI to create or modify files.
          </p>
        </div>
      )}

      <AnimatePresence initial={false}>
        {messages.map((msg, i) => {
          if (msg.role === "tool") {
            return (
              <ToolBadge
                key={i}
                toolType={msg.toolType}
                detail={msg.detail}
              />
            );
          }

          if (msg.role === "assistant" && !msg.content && !isLoading) {
            return null;
          }

          const isUser = msg.role === "user";

          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex items-start gap-2 ${
                isUser ? "flex-row-reverse" : ""
              }`}
            >
              <div
                className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                  isUser
                    ? "bg-white/10 text-zinc-300"
                    : "bg-gradient-to-br from-sky-400 to-violet-400 text-white"
                }`}
              >
                {isUser ? <User size={12} /> : <Bot size={12} />}
              </div>

              <div
                className={`max-w-[85%] rounded-xl px-3 py-2 text-[13px] ${
                  isUser
                    ? "bg-sky-600 text-white"
                    : msg.error
                      ? "border border-red-500/20 bg-red-500/10 text-red-300"
                      : "border border-white/[0.06] bg-white/[0.04] text-zinc-300"
                }`}
              >
                <p className="whitespace-pre-wrap break-words leading-relaxed">
                  {msg.content}
                </p>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>

      {isLoading && (
        <div className="flex items-center gap-2 pl-8 text-xs text-zinc-500">
          <Loader2 size={13} className="animate-spin text-sky-400" />
          <span>AI Thinking...</span>
        </div>
      )}
    </div>

    {/* Input */}
    <div className="border-t border-white/[0.06] p-3">
      <div className="flex items-end gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] p-2 transition-colors focus-within:border-sky-400/40">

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
          className="max-h-32 flex-1 resize-none bg-transparent text-[13px] text-zinc-200 outline-none placeholder:text-zinc-600"
        />

        <motion.button
          type="button"
          onClick={handleChat}
          disabled={isLoading || !message.trim()}
          whileTap={{ scale: 0.95 }}
          aria-label="Send message"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-600 text-white transition-colors hover:bg-sky-500 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {isLoading ? (
            <Loader2 size={14} className="animate-spin" />
          ) : (
            <Send size={14} />
          )}
        </motion.button>

      </div>
    </div>

  </div>
);

};

export default AiChat;
