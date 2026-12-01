import { ArrowLeft, ArrowRight, Code2, MessageSquareText } from "lucide-react";
import { useSelector } from "react-redux";
import { Link, useLocation } from "react-router-dom";
import SEO from "../../../components/SEO.jsx";
import { getDashboardReturnPath } from "../../auth/utils/getDashboardPath.js";

const DsaPracticeLandingPage = () => {
  const user = useSelector((state) => state.auth.user);
  const location = useLocation();
  const returnPath = getDashboardReturnPath(user, location.state?.returnTo);

  return (
    <main className="min-h-screen bg-[#080808] text-white">
      <SEO
        title="DSA Practice for Coding Interviews | LearnHub"
        description="Practice data structures and algorithms with LearnHub. Browse coding questions, track your progress, and revisit due revisions in your student dashboard."
        path="/dsa-practice"
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "DSA Practice", path: "/dsa-practice" },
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
            <Code2 aria-hidden="true" size={26} />
          </div>
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-neutral-400">
            LearnHub DSA Practice
          </p>
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight sm:text-6xl">
            Practice Data Structures and Algorithms for Coding Interviews
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-neutral-400 sm:text-lg">
            Build a consistent practice routine with coding questions, progress
            tracking, and revision tools. Sign in to open your personal DSA
            dashboard.
          </p>

          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Link
              to="/dsa"
              state={{ returnTo: "/dsa-practice" }}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3.5 font-bold text-black transition hover:bg-neutral-200"
            >
              Start DSA practice
              <ArrowRight size={17} />
            </Link>
            <Link
              to="/interview-prep"
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/[0.04] px-5 py-3.5 font-semibold text-white transition hover:bg-white/10"
            >
              <MessageSquareText size={17} />
              Explore interview prep
            </Link>
          </div>
        </div>

        <div className="mx-auto mt-16 grid max-w-5xl gap-4 sm:grid-cols-3">
          {[
            {
              title: "Practice questions",
              description:
                "Work through data structures and algorithm questions from your student dashboard.",
            },
            {
              title: "Track progress",
              description:
                "Keep your completed questions and practice progress organized.",
            },
            {
              title: "Review regularly",
              description:
                "Use revision tools to return to questions and strengthen your understanding.",
            },
          ].map((feature) => (
            <article
              key={feature.title}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-6"
            >
              <h2 className="text-lg font-semibold">{feature.title}</h2>
              <p className="mt-3 text-sm leading-6 text-neutral-400">
                {feature.description}
              </p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
};

export default DsaPracticeLandingPage;
