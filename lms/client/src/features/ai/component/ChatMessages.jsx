
import { useSelector } from "react-redux";
import ChatMessage from "./ChatMessage";

const ChatMessages = () => {
    const { messages, loading } = useSelector(
        (state) => state.ai
    );

    return (
        <div className="flex-1 overflow-y-auto px-4 md:px-10 py-8">

            <div className="max-w-4xl mx-auto">

                {messages.map((message) => (
                    <ChatMessage
                        key={message.id}
                        message={message}
                    />
                ))}

                {loading && (
                    <div className="flex items-center gap-3 mb-6">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/20 bg-white text-black">
                            ✦
                        </div>

                        <div className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3">
                            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-white" />
                            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-white [animation-delay:150ms]" />
                            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-white [animation-delay:300ms]" />
                        </div>
                    </div>
                )}

            </div>

        </div>
    );
};

export default ChatMessages;
