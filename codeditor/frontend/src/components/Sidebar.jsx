import { Coins, Folder, Sparkles, Star, Zap } from "lucide-react";
import { motion } from "motion/react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";

const Sidebar = ({ activeSession, setActiveSession }) => {
  const isProjectsActive = activeSession === "projects";
  const isStarredActive = activeSession === "starred";
  const navigate = useNavigate();
  const { userData } = useSelector((state) => state.user);

  const credits = userData?.credits ?? 0;
  const maxCredits = userData?.plan === "pro" ? 500 : 100;
  const creditPercent = Math.min((credits / maxCredits) * 100, 100);
  const isLowCredits = credits <= 20;

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col justify-between border-r border-slate-200/70 bg-white/60 px-3 py-5 font-sans backdrop-blur-xl transition-colors duration-300 dark:border-white/[0.06] dark:bg-white/[0.03]">
      {/* Top Navigation */}
      <div className="flex flex-col gap-1">
        <p className="mb-1.5 px-3 text-[10.5px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
          Workspace
        </p>

        {/* Projects Tab */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          onClick={() => setActiveSession("projects")}
          className={`relative flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors duration-150 ${
            isProjectsActive
              ? "text-slate-900 dark:text-white"
              : "text-slate-500 hover:bg-slate-100/80 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-slate-200"
          }`}
        >
          {isProjectsActive && (
            <motion.div
              layoutId="sidebar-active-tab"
              transition={{ type: "spring", stiffness: 380, damping: 32 }}
              className="absolute inset-0 rounded-lg border border-slate-900/10 bg-slate-900/5 dark:border-white/10 dark:bg-white/10"
            />
          )}
          <Folder size={17} strokeWidth={2} className="relative z-10" />
          <span className="relative z-10">Projects</span>
        </motion.button>

        {/* Starred Tab */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          onClick={() => setActiveSession("starred")}
          className={`relative flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors duration-150 ${
            isStarredActive
              ? "text-slate-900 dark:text-white"
              : "text-slate-500 hover:bg-slate-100/80 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-slate-200"
          }`}
        >
          {isStarredActive && (
            <motion.div
              layoutId="sidebar-active-tab"
              transition={{ type: "spring", stiffness: 380, damping: 32 }}
              className="absolute inset-0 rounded-lg border border-slate-900/10 bg-slate-900/5 dark:border-white/10 dark:bg-white/10"
            />
          )}
          <Star size={17} strokeWidth={2} className="relative z-10" />
          <span className="relative z-10">Starred</span>
        </motion.button>
      </div>

      {/* Bottom Section: Credits + Upgrade Card */}
      <div className="flex flex-col gap-3">
        {/* AI Credits Card */}
        <div className="rounded-xl border border-slate-200/70 bg-white/70 p-3.5 shadow-sm backdrop-blur-xl dark:border-white/[0.07] dark:bg-white/[0.03] dark:shadow-none">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400">
                <Coins size={14} />
              </div>
              <span className="text-[12px] font-medium text-slate-600 dark:text-slate-400">
                AI Credits
              </span>
            </div>

            <span className="text-[15px] font-bold tabular-nums text-slate-900 dark:text-white">
              {credits}
            </span>
          </div>

          {/* Subtle Credit Progress Bar */}
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/70 dark:bg-white/10">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${creditPercent}%` }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className={`h-full rounded-full ${
                isLowCredits
                  ? "bg-rose-500"
                  : "bg-slate-900 dark:bg-white"
              }`}
            />
          </div>
        </div>

        {/* Upgrade Card */}
        <div className="relative overflow-hidden rounded-xl border border-slate-200/70 bg-gradient-to-b from-white/80 to-slate-50/80 p-3.5 shadow-sm backdrop-blur-xl dark:border-white/[0.08] dark:from-white/[0.05] dark:to-white/[0.02] dark:shadow-none">
          <div className="mb-1 flex items-center justify-between">
            <p className="text-[12.5px] font-semibold text-slate-800 dark:text-slate-200">
              Upgrade Plan
            </p>
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-900/5 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-700 dark:bg-white/10 dark:text-slate-300">
              <Sparkles size={10} />
              {userData?.plan || "Free"}
            </span>
          </div>

          <p className="mb-3 text-[11.5px] leading-snug text-slate-500 dark:text-slate-400">
            Unlock higher limits & faster AI generations.
          </p>

          <motion.button
            type="button"
            onClick={() => navigate("/plan")}
            whileHover={{ scale: 1.015 }}
            whileTap={{ scale: 0.97 }}
            className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-slate-900 py-2 text-[12.5px] font-semibold text-white shadow-sm transition-opacity duration-150 hover:opacity-90 dark:bg-white dark:text-slate-900"
          >
            <Zap size={13} fill="currentColor" />
            Upgrade Now
          </motion.button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
