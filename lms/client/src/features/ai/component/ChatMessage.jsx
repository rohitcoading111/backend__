import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
const ChatMessage = ({ message }) => {
    const isAI = message.role === "assistant";

    return (
        <div className={`flex gap-3 mb-7 ${isAI ? "justify-start" : "justify-end"}`}>

            {isAI && (
                <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white text-black">
                    ✦
                </div>
            )}

            <div className={`max-w-[85%] md:max-w-[75%] ${isAI ? "" : "flex flex-col items-end"}`}>

                <p className="mb-2 px-1 text-xs font-semibold text-neutral-400">
                    {isAI ? "LearnHub AI" : "You"}
                </p>

               <div className="prose prose-invert prose-sm max-w-none
    prose-headings:text-white
    prose-p:text-slate-200
    prose-strong:text-white
    prose-li:text-slate-200
    prose-a:text-neutral-300">

    <ReactMarkdown remarkPlugins={[remarkGfm]}>
        {message.content}
    </ReactMarkdown>

</div>

            </div>

            {!isAI && (
                <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/[0.08] text-sm font-semibold text-white">
                    U
                </div>
            )}

        </div>
    );
};

export default ChatMessage;
