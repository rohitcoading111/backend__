import { motion } from "motion/react";
import {  TerminalSquare, X } from "lucide-react";
import Terminal from "./Terminal";
import {useSelector} from "react-redux"
const BottomPannel = ({ projectId, onClose }) => {
  const { currentProject } = useSelector((state) => state.project);
  projectId = currentProject?._id;
  const userId = currentProject?.owner?._id || currentProject?.owner;

  return (
    <motion.div
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: 256, opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="flex shrink-0 flex-col overflow-hidden border-t border-white/[0.06] bg-[#111113]"
    >
      <div className="flex h-9 shrink-0 items-center justify-between border-b border-white/[0.06] px-3">
        <div className="flex items-center gap-1">
          <h2 className=" text-white relative flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11px] font-semibold tracking-wide transition-colors">
            <TerminalSquare size={13} className="reletive" />
            <span className="reletive uppercase">Terminal</span>
          </h2>
        </div>

        <button
          onClick={onClose}
          title="Close panel"
          className="rounded-md p-1 text-zinc-500 hover:bg-white/10 hover:text-white"
        >
          <X size={14} />
        </button>
      </div>

      <div className="min-h-0 flex-1">
        <Terminal projectId={projectId} userId={userId} />
      </div>
    </motion.div>
  );
};

export default BottomPannel;
