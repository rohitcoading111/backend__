import { Zap, Crown, Rocket, ArrowLeft, Sparkles, Check } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";
const plans = [
  {
    key: "free",
    name: "Free",
    description: "For trying out the VertexAI IDE.",
    price: "₹0",
    period: "/month",
    credits: "100 AI credits",
    icon: Zap,
    features: [
      "100 AI credits / month",
      "AI code generation",
      "Project editor",
      "HTML / CSS / JS preview",
      "React preview",
      "Basic project management",
    ],
    button: "Current Plan",
    current: true,
  },
  {
    key: "pro",
    name: "Pro",
    description: "For solo developers building real projects.",
    price: "₹499",
    period: "/month",
    credits: "1,000 AI credits",
    icon: Crown,
    popular: true,
    features: [
      "1,000 AI credits / month",
      "Advanced AI code generation",
      "Unlimited projects",
      "Full-stack framework previews",
      "GitHub integration & export",
      "Priority AI response speed",
    ],
    button: "Upgrade to Pro",
    current: false,
  },
  {
    key: "team",
    name: "Team",
    description: "For teams and heavy production workflows.",
    price: "₹1,499",
    period: "/month",
    credits: "5,000 AI credits",
    icon: Rocket,
    features: [
      "5,000 AI credits / month",
      "Custom AI model selection",
      "Real-time team collaboration",
      "Shared project workspaces",
      "Custom domain deployment",
      "24/7 dedicated priority support",
    ],
    button: "Upgrade to Team",
    current: false,
  },
];

const Plan = () => {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-slate-50 px-5 py-8 text-slate-900 dark:bg-[#07070c] dark:text-white">
      <div
        className="pointer-events-none fixed left-1/2 top-0 h-[500px] w-[700px] -translate-x-1/2 rounded-full
       bg-indigo-500/[0.08] blur-[140px]"
      />

      <div className="reletive mx-automax-w-6xl ">
        <div className="mb-12 flex items-center justify-between">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm 
           font-medium text-slate-600 transition hover:bg-slate-50 dark:border-white/[0.08] dark:bg-white/[0.03]
            dark:text-slate-300 dark:hover:bg-white/[0.06]"
          >
            <ArrowLeft size={16} />
            Back
          </button>

          <div className="text-sm font-semibold">Vertex Ai</div>
        </div>
      </div>

      <div className="mx-auto mb-12 max-w-2xl text-center">
        <div
          className="mx-auto mb-4 flex w-fit items-center gap-2 rounded-full border border-indigo-500/20
         bg-indigo-500/10 px-3 py-1.5 text-xs font-medium text-indigo-600 dark:text-indigo-300"
        >
          <Sparkles size={13} />
          Simple Pricing for developers
        </div>

        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          Build more.
          <span className="text-indigo-500"> Ship faster.</span>
        </h1>
        <p className="mt-4 text-sm leading-6 text-slate-500 dark:text-slate-400">
          Choose a plan that gives you the AI credits you need to build and
          iterate faster.
        </p>
      </div>
      <div className="grid gap-5 md:grid-cols-3">
        {plans.map((p, index) => {
          const Icon = p.icon;
          return (
            <motion.div
              key={p.name}
              initial={{
                opacity: 0,
                y: 20,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                delay: index * 0.08,
              }}
              whileHover={{
                y: -4,
              }}
              className={`relative flex flex-col rounded-2xl border p-6 transition ${
                p.popular
                  ? "border-indigo-500/40 bg-white shadow-xl shadow-indigo-500/10 dark:bg-white/[0.05]"
                  : "border-slate-200 bg-white/70 dark:border-white/[0.08] dark:bg-white/[0.03]"
              }`}
            >
              {p.popular && (
                <div
                  className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-indigo-600
                     px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white"
                >
                  Most Popular
                </div>
              )}

              <div className="mb-5 flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900/5 text-slate-700 dark:bg-white/10 dark:text-white">
                <Icon size={16} />
              </div>
              <h1 className="text-lg font-bold">{p.name}</h1>
              <p className="mt-1 min-h-[40px] text-xs leading-5 text-slate-500 dark:text-slate-400">
                {p.description}
              </p>
              <div className="mt-5 flex items-end gap-1">
                <span className="text-3xl font-bold tracking-tight">
                  {p.price}
                </span>
                <span className="mb-1 text-xs text-slate-400">{p.period}</span>
              </div>

              <div
                className="mt-4 flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-700
               dark:border-white/[0.07] dark:bg-white/[0.04] dark:text-slate-200"
              >
                <Zap className="h-3.5 w-3.5 text-indigo-500" />
                <span>{p.credits}</span>
              </div>

              <button
                disabled={p.current}
                className={`mt-5 w-full rounded-lg py-2.5 text-xs font-semibold transition ${
                  p.current
                    ? "cursor-default bg-slate-100 text-slate-400 dark:bg-white/[0.06] dark:text-slate-500"
                    : p.popular
                      ? "bg-indigo-400 text-white hover:bg-indigo-500"
                      : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.08]"
                }`}
              >
                {p.button}
              </button>

              <div className="mt-6 border-t border-slate-200 pt-5 dark:border-white/[0.07]">
                <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Includes
                </p>
                <ul className="space-y-3">
                  {p.features.map((f, index) => (
                    <li
                      key={f}
                      className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300"
                    >
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-500" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default Plan;
