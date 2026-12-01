import ChatMessages from "../component/ChatMessages";
import ChatInput from "../component/ChatInput";
import CourseGenerator from "../component/CourseGenerator";
import useAIChat from "../hooks/useAIChat";
import { useSelector } from "react-redux";
import { Link, useLocation } from "react-router-dom";
import { useState } from "react";
import {
    ArrowLeft,
    BookOpen,
    Building2,
    GraduationCap,
    Radio,
} from "lucide-react";
import { getDashboardReturnPath } from "../../auth/utils/getDashboardPath.js";

const suggestions = [
    {
        icon: BookOpen,
        title: "Course Management",
        question: "What services does LearnHub provide?",
    },
    {
        icon: Radio,
        title: "Live Classes",
        question: "How do live classes work on LearnHub?",
    },
    {
        icon: GraduationCap,
        title: "Student Learning",
        question: "How can students enroll in courses?",
    },
    {
        icon: Building2,
        title: "Organization",
        question: "What can an organization administrator do?",
    },
];

const AIChat = () => {
    const user = useSelector((state) => state.auth.user);
    const location = useLocation();
    const [showCourseGenerator, setShowCourseGenerator] = useState(
        Boolean(location.state?.openCourseGenerator)
    );
    const {
        messages,
        loading,
        error,
        sendMessage,
    } = useAIChat();
    const returnPath = getDashboardReturnPath(user, location.state?.returnTo);

    const handleSuggestion = (question) => {
        sendMessage(question);
    };

    return (
        <div className="flex min-h-screen flex-col bg-[#080808] text-white">

            {/* Header */}
            <header className="sticky top-0 z-30 flex min-h-[76px] flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#080808]/95 px-4 py-3 backdrop-blur-xl sm:px-6 md:px-10">

                <div className="flex min-w-0 items-center gap-3">

                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/20 bg-white text-black">
                        ✦
                    </div>

                    <div>
                        <h1 className="font-bold text-lg tracking-tight">
                            LearnHub <span className="text-neutral-300">AI</span>
                        </h1>

                        <p className="hidden text-xs text-neutral-400 sm:block">
                            Your intelligent learning companion
                        </p>
                    </div>

                </div>

                <div className="flex flex-wrap items-center justify-end gap-2">
                    <Link
                        to={returnPath}
                        className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-xs font-semibold text-neutral-200 transition hover:border-white/35 hover:bg-white/10 sm:px-4 sm:text-sm"
                    >
                        <ArrowLeft size={15} />
                        <span className="hidden sm:inline">
                            {returnPath === "/" ? "Back to home" : "Back to dashboard"}
                        </span>
                        <span className="sm:hidden">Back</span>
                    </Link>
                    {user?.role === "INSTRUCTOR" && (
                        <button
                            type="button"
                            aria-expanded={showCourseGenerator}
                            onClick={() => setShowCourseGenerator((visible) => !visible)}
                            className="rounded-xl border border-white/20 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/10"
                        >
                            {showCourseGenerator ? (
                                "Close course builder"
                            ) : (
                                <>
                                    <span className="sm:hidden">AI Course</span>
                                    <span className="hidden sm:inline">
                                        Create course with AI
                                    </span>
                                </>
                            )}
                        </button>
                    )}
                    <div className="hidden items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-3 py-2 sm:flex">
                        <span className="h-2 w-2 animate-pulse rounded-full bg-white" />
                        <span className="text-xs font-medium text-neutral-300">
                            Online
                        </span>
                    </div>
                </div>

            </header>

            {showCourseGenerator && user?.role === "INSTRUCTOR" && (
                <div className="border-b border-white/10 px-4 py-4 sm:px-6 md:px-10">
                    <CourseGenerator />
                </div>
            )}

            {/* Main Chat Area */}
            <main className="flex-1 flex flex-col min-h-0">

                {messages.length === 0 ? (

                    <div className="flex-1 flex items-center justify-center px-5 py-12">

                        <div className="max-w-3xl w-full text-center">

                            <div className="mx-auto mb-8 flex h-20 w-20 items-center justify-center rounded-3xl border border-white/15 bg-white/[0.05] text-4xl">
                                ✦
                            </div>

                            <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-neutral-400">
                                LearnHub Intelligence
                            </p>

                            <h2 className="text-3xl font-bold leading-tight tracking-tight md:text-5xl">
                                How can I help you
                                <span className="block text-neutral-300">
                                    today?
                                </span>
                            </h2>

                            <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-neutral-400 md:text-base">
                                Ask me anything about LearnHub, courses,
                                live classes, student learning and platform features.
                            </p>

                            {/* Suggestions */}
                            <div className="mt-10 grid grid-cols-1 gap-3 text-left sm:grid-cols-2">

                                {suggestions.map((item) => (
                                    <button
                                        key={item.title}
                                        onClick={() => handleSuggestion(item.question)}
                                        disabled={loading}
                                        className="group rounded-2xl border border-white/10 bg-white/[0.035] p-4 text-left transition-all duration-300 hover:border-white/30 hover:bg-white/[0.07]"
                                    >
                                        <div className="flex items-center justify-between">

                                            <div>
                                                <item.icon
                                                    size={19}
                                                    className="text-neutral-300"
                                                />

                                                <h3 className="mt-3 text-sm font-semibold text-neutral-200 group-hover:text-white">
                                                    {item.title}
                                                </h3>

                                                <p className="mt-1 text-xs text-neutral-500">
                                                    Explore LearnHub features
                                                </p>
                                            </div>

                                            <span className="text-neutral-500 transition-all group-hover:translate-x-1 group-hover:text-white">
                                                →
                                            </span>

                                        </div>
                                    </button>
                                ))}

                            </div>

                        </div>

                    </div>

                ) : (

                    <ChatMessages />

                )}

                {error && (
                    <div className="max-w-4xl mx-auto w-full px-5 pb-3">
                        <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl p-3">
                            {error}
                        </p>
                    </div>
                )}

                <ChatInput
                    onSend={sendMessage}
                    loading={loading}
                />

            </main>

        </div>
    );
};

export default AIChat;
