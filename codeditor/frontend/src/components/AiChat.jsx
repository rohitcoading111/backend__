import {
  FileMinus,
  FilePen,
  FilePlus2,
  FolderPlus,
  Send,
  Sparkles,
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
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center justify-center"
    >
      <div className="flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1 text-[11.5px] text-zinc-400">
        <Icon size={14} className={meta.color} />
        <span>{meta.label}</span>
        {detail && <span className="text-zinc-500">&middot; {detail}</span>}
      </div>
    </motion.div>
  );
};

const AiChat = ({ projectId, history = [] }) => {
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
       console.log("TOOL DATA:", data); // <-- यह ब्राउज़र Console में असली नाम दिखाएगा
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
          if (done) {
            break;
          }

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
            if (!dataText) {
              continue;
            }

            let data;
            try {
              data = JSON.parse(dataText);
            } catch (error) {
              data = {
                content: dataText,
              };
            }

            if (eventType === "message" && typeof data.content === "string") {
              updateAssistantMessage(data.content);
            } else if (eventType === "error") {
              throw new Error(data.message || "AI request failed.");
            }

            onEvent(eventType, data);
          }
        }
      } finally {
        reader.releaseLock();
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
    <div className="flex h-full w-80 shrink-0 flex-col border-l border-white/[0.06] bg-[#111113]/90 backdrop-blur-xl">
      <div className="flex h-10 shrink-0 items-center gap-2 border-b border-white/[0.06] px-3">
        <span className="text-xs font-semibold tracking-wider text-zinc-300">
          VertexAI Chat
        </span>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-3">
        {messages.length === 0 && (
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

            return (
              <div
                key={i}
                className={`rounded-lg p-2 text-[13px] ${
                  msg.role === "user"
                    ? "ml-5 bg-sky-500/10 text-sky-100"
                    : "mr-3 bg-white/[0.04] text-zinc-300"
                }`}
              >
                <p className="mb-1 text-[10px] uppercase tracking-wider text-zinc-500">
                  {msg.role === "user" ? "You" : "AI"}
                </p>
                <p className="whitespace-pre-wrap">
                  {msg.content || (isLoading ? "Thinking..." : "")}
                </p>
              </div>
            );
          })}
        </AnimatePresence>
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
