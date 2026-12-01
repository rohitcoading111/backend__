
import { useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";

const ChatInput = ({ onSend, loading }) => {
    const [question, setQuestion] = useState("");
    const [image, setImage] = useState(null);
    const [attachmentError, setAttachmentError] = useState("");
    const imageInputRef = useRef(null);

    const handleSubmit = (e) => {
        e.preventDefault();

        if ((!question.trim() && !image) || loading) return;

        onSend(question.trim(), image);
        setQuestion("");
        setImage(null);
        setAttachmentError("");
        if (imageInputRef.current) {
            imageInputRef.current.value = "";
        }
    };

    return (
        <div className="px-4 md:px-10 pb-6 pt-3">

            <div className="max-w-4xl mx-auto">

                <form
                    onSubmit={handleSubmit}
                    className="ai-chat-composer relative rounded-2xl border border-white/15 bg-[#111111] p-3 shadow-2xl shadow-black/30 transition-all focus-within:border-white/45 focus-within:ring-2 focus-within:ring-white/10"
                >

                    <textarea
                        value={question}
                        onChange={(e) => setQuestion(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === "Enter" && !e.shiftKey) {
                                e.preventDefault();
                                handleSubmit(e);
                            }
                        }}
                        placeholder="Message LearnHub AI..."
                        aria-label="Message LearnHub AI"
                        rows={2}
                        disabled={loading}
                        className="block w-full resize-none border-0 bg-transparent px-3 py-2 text-sm leading-6 text-neutral-100 shadow-none outline-none ring-0 placeholder:text-neutral-500 focus:border-0 focus:outline-none focus:ring-0"
                    />

                    <div className="flex items-center justify-between mt-2">

                        <div className="flex min-w-0 items-center gap-3">
                            <input
                                ref={imageInputRef}
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                aria-label="Choose an image to send to LearnHub AI"
                                className="hidden"
                                disabled={loading}
                                onChange={(event) => {
                                    const file = event.target.files?.[0] || null;
                                    setAttachmentError("");

                                    if (file && file.size > 5 * 1024 * 1024) {
                                        setImage(null);
                                        setAttachmentError("Image must be 5 MB or smaller.");
                                        event.target.value = "";
                                        return;
                                    }

                                    setImage(file);
                                }}
                            />
                            <button
                                type="button"
                                onClick={() => imageInputRef.current?.click()}
                                disabled={loading}
                                aria-label="Attach image"
                                title="Attach image"
                                className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl text-neutral-400 transition hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <ImagePlus size={20} />
                            </button>
                            <p className="truncate text-xs text-neutral-500">
                                {image ? image.name : "Enter to send | Shift + Enter for a new line"}
                            </p>
                            {image && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setImage(null);
                                        if (imageInputRef.current) {
                                            imageInputRef.current.value = "";
                                        }
                                    }}
                                    aria-label="Remove attached image"
                                    className="flex-shrink-0 text-neutral-500 hover:text-white"
                                >
                                    <X size={16} />
                                </button>
                            )}
                        </div>

                        <button
                            type="submit"
                            aria-label="Send message"
                            disabled={(!question.trim() && !image) || loading}
                            className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-black transition-all hover:scale-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            ↑
                        </button>

                    </div>

                </form>

                {attachmentError && (
                    <p role="alert" className="mt-2 text-xs text-neutral-300">
                        {attachmentError}
                    </p>
                )}

                <p className="mt-3 text-center text-[11px] text-neutral-500">
                    LearnHub AI can make mistakes. Verify important information.
                </p>

            </div>

        </div>
    );
};

export default ChatInput;
