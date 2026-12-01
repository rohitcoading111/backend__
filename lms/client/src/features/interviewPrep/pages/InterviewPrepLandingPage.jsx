import {
  ArrowLeft,
  ArrowRight,
  Code2,
  MessageSquareText,
  Search,
} from "lucide-react";
import { useSelector } from "react-redux";
import { Link, useLocation } from "react-router-dom";
import SEO from "../../../components/SEO.jsx";
import { getDashboardReturnPath } from "../../auth/utils/getDashboardPath.js";

const benefits = [
  {
    title: "Explore interview questions",
    description:
      "Browse technical questions organized into topics to focus your preparation.",
    icon: MessageSquareText,
  },
  {
    title: "Find the right practice",
    description:
      "Search questions and filter them by difficulty as you build your fundamentals.",
    icon: Search,
  },
  {
    title: "Track your preparation",
    description:
      "Sign in to mark questions complete and keep your practice progress organized.",
    icon: Code2,
  },
];

const InterviewPrepLandingPage = () => {
  const user = useSelector((state) => state.auth.user);
  const location = useLocation();
  const returnPath = getDashboardReturnPath(user, location.state?.returnTo);

  return (
    <main className="min-h-screen bg-[#080808] text-white">
      <SEO
        title="Technical Interview Preparation | LearnHub"
        description="Prepare for technical interviews with topic-based questions, difficulty filters, search, and progress tracking on LearnHub."
        path="/interview-prep"
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Interview Prep", path: "/interview-prep" },
        ]}
      />

      <header className="border-b border-white/10">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
          <Link
            to={returnPath}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 text-sm font-semibold text-neutral-200 transition hover:border-white/35 hover:bg-white/10"
          >
            <ArrowLeft size={16} />
            {returnPath === "/" ? "Back to home" : "Back to dashboard"}
          </Link>
          <Link
            to="/"
            className="text-sm font-bold tracking-tight text-neutral-300 transition hover:text-white"
          >
            LearnHub
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mx-auto mb-7 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/15 bg-white/[0.06]">
            <MessageSquareText aria-hidden="true" size={26} />
          </div>
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-neutral-400">
            LearnHub Interview Preparation
          </p>
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight sm:text-6xl">
            Prepare for Your Next Technical Interview
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-neutral-400 sm:text-lg">
            Strengthen your fundamentals with technical interview questions
            organized by topic and difficulty. Browse the practice page to
            explore questions and track your progress.
          </p>

          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Link
              to="/interview"
              state={{ returnTo: "/interview-prep" }}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3.5 font-bold text-black transition hover:bg-neutral-200"
            >
              Browse interview questions
              <ArrowRight size={17} />
            </Link>
            <Link
              to="/dsa-practice"
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/[0.04] px-5 py-3.5 font-semibold text-white transition hover:bg-white/10"
            >
              <Code2 size={17} />
              Explore DSA practice
            </Link>
          </div>
        </div>

        <div className="mx-auto mt-16 grid max-w-5xl gap-4 sm:grid-cols-3">
          {benefits.map(({ title, description, icon: Icon }) => (
            <article
              key={title}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-6"
            >
              <Icon
                aria-hidden="true"
                size={20}
                className="text-neutral-300"
              />
              <h2 className="mt-4 text-lg font-semibold">{title}</h2>
              <p className="mt-3 text-sm leading-6 text-neutral-400">
                {description}
              </p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
};

export default InterviewPrepLandingPage;
