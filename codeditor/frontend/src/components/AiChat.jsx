import { Sparkles } from "lucide-react";
import { useState } from "react";

const AiChat = () => {
  const [messages, setMessages] = useState([]);
  return (
    <div className="h-full flex w-80 shrink-0 flex-col border-l border-white/[0.06] bg-[#111113]/90 backdrop-blur-xl">
      <div className="flex h-10 shrink-0 items-center gap-2 border-b border-white/[0.06] px-3">
        <span className="text-xs font-semibold tracking-wider text-zinc-300">
          VertexAI Chat
        </span>
      </div>
      <div className="flex-1 space-y-3 overflow-y-auto p-3">
        {messages.length == 0 && (
          <div className="mt-10 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/[0.06] bg-white/[0.02]">
              <Sparkles size={22} className="text-zinc-600"  />
            </div>
           <p className='text-sm font-medium text-zinc-400'>What do you want to build?</p>
            <p className='mt-1.5 text-xs text-zinc-600 '>Ask me to create or modify files.</p>

          </div>
        )}
      </div>
    </div>
  );
};

export default AiChat;
