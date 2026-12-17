import { Folder, Star } from "lucide-react";
import { motion } from "motion/react";

const Sidebar = ({ activeSession, setActiveSession }) => {
  const isProjectsActive = activeSession === "projects";
  const isStarredActive = activeSession === "starred";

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
    </div>
  );
};

export default Sidebar;
