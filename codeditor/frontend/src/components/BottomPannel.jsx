import { motion } from "motion/react";
const BottomPannel = ({ id }) => {
  return (
    <motion.div
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: 256, opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="flex shrink-0 flex-col overflow-hidden border-t border-white/[0.06] bg-[#111113]"
    ></motion.div>
  );
};

export default BottomPannel;
