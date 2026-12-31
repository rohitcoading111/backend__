import { Folder, Star, Zap } from "lucide-react";
import { motion } from "motion/react";
import {useNavigate} from "react-router-dom"

const Sidebar = ({ activeSession, setActiveSession }) => {
  const isProjectsActive = activeSession === "projects";
  const isStarredActive = activeSession === "starred";
  const navigate = useNavigate()

  return (
    <div className="flex h-full w-64 shrink-0 flex-col border-r border-slate-200/70 bg-white/60 px-3 py-5 font-sans backdrop-blur-xl transition-colors duration-300 dark:border-white/5 dark:bg-white/5">
      <div className="flex flex-col gap-1">
        {/* Projects Tab */}
        <motion.div
          whileTap={{ scale: 0.97 }}
          onClick={() => setActiveSession("projects")}
          className={`relative flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-150 ${
            isProjectsActive
              ? "text-slate-900 dark:text-white"
              : "text-slate-500 hover:bg-slate-100/80 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-slate-200"
          }`}
        >
          {isProjectsActive && (
            <div className="absolute inset-0 rounded-lg border border-slate-900/10 bg-slate-900/5 dark:border-white/10 dark:bg-white/10" />
          )}
          <Folder size={17} strokeWidth={2} className="relative z-10" />
          <span className="relative z-10">Projects</span>
        </motion.div>

        {/* Starred Tab */}
        <motion.div
          whileTap={{ scale: 0.97 }}
          onClick={() => setActiveSession("starred")}
          className={`relative flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-150 ${
            isStarredActive
              ? "text-slate-900 dark:text-white"
              : "text-slate-500 hover:bg-slate-100/80 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-slate-200"
          }`}
        >
          {isStarredActive && (
            <div className="absolute inset-0 rounded-lg border border-slate-900/10 bg-slate-900/5 dark:border-white/10 dark:bg-white/10" />
          )}
          <Star size={17} strokeWidth={2} className="relative z-10" />
          <span className="relative z-10">Starred</span>
        </motion.div>
      </div>

      <div className="my-4 h-px bg-slate-200/70 dark:bg-white/[0.06] " />

      <div className="rounded-xl border border-slate-200/70 bg-white/70 p-3.5 shadow-sm backdrop-blur-xl dark:border-white/[0.07] dark:bg-white/[0.03] dark:shadow-none">
        <p className="mb-1 text-[12.5px] font-medium text-slate-700 dark:text-slate-300 ">
          Upgrade Plan
        </p>
        <p className="mb-3 text-[11.5px] leading-snug text-slate-400 dark:text-slate-500">
          Upgrade to pro for more credits
        </p>
        <motion.button
        onClick={() =>navigate("/plan") }
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-slate-900 py-2 text-[12.5px] font-semibold text-white shadow-sm transition-opacity duration-150 hover:opacity-90 dark:bg-white dark:text-slate-900"
        >
          <Zap size={13} fill="currentColour" />
          Upgrade Now
        </motion.button>
      </div>
    </div>
  );
};

export default Sidebar;
