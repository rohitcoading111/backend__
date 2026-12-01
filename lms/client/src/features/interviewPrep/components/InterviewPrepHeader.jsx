import { ArrowLeft, Bot, Code2 } from "lucide-react";
import { Link } from "react-router-dom";

const InterviewPrepHeader = ({ returnPath }) => {
  return (
    <header className="relative mb-8 overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-br from-neutral-900 to-black p-6 sm:p-8">
      <div className="relative flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-3 py-1.5 text-sm text-neutral-300">
            <span>✦</span>
            <span>Interview Preparation</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Prepare for your next{" "}
            <span className="text-neutral-300">technical interview.</span>
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-neutral-400 sm:text-base">
            Practice technical interview questions, strengthen your fundamentals,
            and track your preparation progress with LearnHub.
          </p>
        </div>

        <nav
          aria-label="Interview preparation navigation"
          className="flex flex-wrap gap-2"
        >
          <Link
            to={returnPath}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] px-3 py-2.5 text-xs font-semibold text-neutral-200 transition hover:bg-white/10 sm:px-4 sm:text-sm"
          >
            <ArrowLeft size={15} />
            {returnPath === "/" ? "Back to home" : "Back to dashboard"}
          </Link>
          <Link
            to="/dsa-practice"
            state={{ returnTo: returnPath }}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] px-3 py-2.5 text-xs font-semibold text-neutral-200 transition hover:bg-white/10 sm:px-4 sm:text-sm"
          >
            <Code2 size={15} />
            DSA Practice
          </Link>
          <Link
            to="/ai-assistant"
            state={{ returnTo: returnPath }}
            className="inline-flex items-center gap-2 rounded-xl bg-white px-3 py-2.5 text-xs font-semibold text-black transition hover:bg-neutral-200 sm:px-4 sm:text-sm"
          >
            <Bot size={15} />
            AI Assistant
          </Link>
        </nav>
      </div>
    </header>
  );
};

export default InterviewPrepHeader;
