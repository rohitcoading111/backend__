import {
  Zap,
  Crown,
  Rocket,
  ArrowLeft,
  Sparkles,
  Check,
  Currency,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { color, motion } from "motion/react";
import { updateUserCredits } from "../redux/userSlice.js";
import { createPayement, verifyPayement } from "../features/payement.js";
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
    price: "₹299",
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
    price: "₹799",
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
  const dispatch = useDispatch();
  const { userData } = useSelector((state) => state.user);

  const handlePayement = async (plan) => {
    try {
      if (plan.key == "free" || plan.current) return;
      const data = await createPayement(plan.key);
      console.log(data);
      const options = {
        key: data.key_id,
        amount: data.order.amount,
        currency: data.order.currency || "INR",
        name: "Vertex Ai",
        description: `${plan.name}`,
        order_id: data.order.id,
        handler: async (response) => {
          const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
            response;
          const verifyRes = await verifyPayement({
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature,
          });

          const planCreditsMap = { pro: 1000, team: 5000 };
          const updatedCredits =
            verifyRes?.credits ??
            (userData?.credits ?? 0) + (planCreditsMap[plan.key] || 0);

          dispatch(
            updateUserCredits({
              credits: updatedCredits,
              plan: plan.key,
            }),
          );

          navigate(-1);
        },

        theme: {
          color: "#4f46e5",
        },
      };
      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-zinc-50 px-5 py-8 text-zinc-900 transition-colors duration-300 dark:bg-[#09090b] dark:text-zinc-50">
      <div className="pointer-events-none fixed left-1/2 top-[-10%] h-[480px] w-[780px] -translate-x-1/2 rounded-full bg-indigo-500/[0.09] blur-[140px] dark:bg-indigo-500/[0.14]" />
      <div className="pointer-events-none fixed bottom-[-10%] right-[-5%] h-[380px] w-[380px] rounded-full bg-violet-500/[0.06] blur-[130px] dark:bg-violet-500/[0.1]" />

      <div className="relative mx-auto max-w-6xl">
        <div className="mb-14 flex items-center justify-between">
          <button
            onClick={() => navigate(-1)}
            className="group flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-sm font-medium text-zinc-700 shadow-xs transition-all hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:bg-zinc-800/80 dark:hover:text-white"
          >
            <ArrowLeft
              size={16}
              className="transition-transform group-hover:-translate-x-0.5"
            />
            Back
          </button>

          <div className="flex items-center gap-2 rounded-full border border-zinc-200/80 bg-white/80 px-3.5 py-1.5 text-xs font-bold tracking-tight text-zinc-900 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-100">
            <span className="h-2 w-2 rounded-full bg-indigo-500 shadow-[0_0_8px_#6366f1]" />
            Vertex AI
          </div>
        </div>

        <div className="mx-auto mb-16 max-w-2xl text-center">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mx-auto mb-5 flex w-fit items-center gap-2 rounded-full border border-indigo-500/20 bg-indigo-50 px-3.5 py-1.5 text-xs font-semibold text-indigo-600 dark:border-indigo-500/25 dark:bg-indigo-500/10 dark:text-indigo-300"
          >
            <Sparkles size={13} className="text-indigo-500" />
            Simple pricing for developers
          </motion.div>

          <h1 className="text-4xl font-extrabold tracking-tight text-zinc-950 sm:text-5xl dark:text-white">
            Build more.{" "}
            <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 bg-clip-text text-transparent dark:from-indigo-400 dark:via-violet-400 dark:to-purple-400">
              Ship faster.
            </span>
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-400">
            Choose a plan that gives you the AI credits you need to build and
            iterate faster.
          </p>
        </div>

        <div className="grid items-stretch gap-6 md:grid-cols-3">
          {plans.map((p, index) => {
            const Icon = p.icon;
            return (
              <motion.div
                key={p.key}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1, duration: 0.4 }}
                whileHover={{ y: -6 }}
                className={`relative flex flex-col rounded-3xl border p-7 transition-all duration-300 ${
                  p.popular
                    ? "border-indigo-500/60 bg-white shadow-2xl shadow-indigo-500/10 ring-1 ring-indigo-500/20 md:-translate-y-2 dark:border-indigo-500/50 dark:bg-zinc-900/95 dark:shadow-indigo-500/15"
                    : "border-zinc-200/90 bg-white shadow-sm hover:border-zinc-300 hover:shadow-md dark:border-zinc-800/90 dark:bg-zinc-900/50 dark:hover:border-zinc-700"
                }`}
              >
                {p.popular && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-3.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-md shadow-indigo-500/25">
                    Most Popular
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-2xl border ${
                      p.popular
                        ? "border-indigo-500/25 bg-indigo-50 text-indigo-600 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-400"
                        : "border-zinc-200 bg-zinc-100 text-zinc-700 dark:border-zinc-800 dark:bg-zinc-800/80 dark:text-zinc-200"
                    }`}
                  >
                    <Icon size={18} />
                  </div>
                </div>

                <h2 className="mt-5 text-xl font-bold tracking-tight text-zinc-950 dark:text-white">
                  {p.name}
                </h2>
                <p className="mt-1.5 min-h-[40px] text-xs leading-5 text-zinc-500 dark:text-zinc-400">
                  {p.description}
                </p>

                <div className="mt-5 flex items-baseline gap-1">
                  <span className="text-4xl font-extrabold tracking-tight text-zinc-950 dark:text-white">
                    {p.price}
                  </span>
                  <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                    {p.period}
                  </span>
                </div>

                <div
                  className={`mt-5 flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
                    p.popular
                      ? "border-indigo-500/20 bg-indigo-50/80 text-indigo-700 dark:border-indigo-500/25 dark:bg-indigo-500/10 dark:text-indigo-300"
                      : "border-zinc-200 bg-zinc-50 text-zinc-700 dark:border-zinc-800 dark:bg-zinc-800/60 dark:text-zinc-200"
                  }`}
                >
                  <Zap className="h-3.5 w-3.5 shrink-0 fill-indigo-500 text-indigo-500" />
                  <span>{p.credits}</span>
                </div>

                <button
                  onClick={() => handlePayement(p)}
                  disabled={p.current}
                  className={`mt-6 w-full rounded-xl py-3 text-xs font-semibold tracking-wide transition-all duration-200 ${
                    p.current
                      ? "cursor-default border border-zinc-200 bg-zinc-100 text-zinc-400 dark:border-zinc-800 dark:bg-zinc-800/50 dark:text-zinc-500"
                      : p.popular
                        ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-500/25 hover:from-indigo-500 hover:to-violet-500 active:scale-[0.98]"
                        : "bg-zinc-900 text-white shadow-sm hover:bg-zinc-800 active:scale-[0.98] dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
                  }`}
                >
                  {p.button}
                </button>

                <div className="mt-7 flex-1 border-t border-zinc-200/80 pt-6 dark:border-zinc-800">
                  <p className="mb-3.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                    What's included
                  </p>
                  <ul className="space-y-3">
                    {p.features.map((f) => (
                      <li
                        key={f}
                        className="flex items-start gap-2.5 text-xs text-zinc-600 dark:text-zinc-300"
                      >
                        <div className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-indigo-500/10 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
                          <Check className="h-2.5 w-2.5 stroke-[3]" />
                        </div>
                        <span className="leading-relaxed">{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            );
          })}
        </div>

        <div className="mt-12 text-center text-xs text-zinc-400 dark:text-zinc-500">
          Credits reset every month. Unused credits do not roll over.
        </div>
      </div>
    </div>
  );
};

export default Plan;
