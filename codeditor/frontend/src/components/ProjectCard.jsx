import React, { useState } from "react";
import { Star } from "lucide-react";
import { motion } from "motion/react";
import {useDispatch} from "react-redux"
import { deleteProject, toggleStarProject } from "../features/project.js";
import {starProject} from "../redux/projectSlice.js"
const ProjectCard = ({ project }) => {
  const [loadingStar, setLoadingStar] = useState(false);
  const dispatch = useDispatch();
  const handleToggleStar = async () => {
    setLoadingStar(true);
    await toggleStarProject(project._id);
    dispatch(starProject(project._id))
  };

  const handleDelete = async () => {
    await deleteProject(project._id);
  };
  return (
    <motion.div
      initial={{
        opacity: 0,
        y: 8,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      exit={{
        opacity: 0,
        scale: 0.97,
      }}
      whileHover={{
        y: -3,
      }}
      transition={{
        duration: 0.18,
        ease: "easeOut",
      }}
      className="group relative cursor-pointer rounded-2xl border border-black/6 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-200 
       hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)] dark:border-white/7 dark:bg-white/3 dark:shadow-none dark:hover:border-white/14 dark:hover:bg-white/4.5"
    >
      <motion.div
        whileTap={{
          scale: 0.9,
        }}
        disabled={loadingStar}
        onClick={handleToggleStar}
        className={`absolute right-4 top-4 rounded-md p-1 transition-opacity hover:text-amber-400 ${
          project.starred
            ? "opacity-100 text-amber-400"
            : "opacity-0 text-zinc-300 group-hover:opacity-100 dark:text-zinc-600"
        } ${loadingStar ? "cursor-wait opacity-60" : ""}`}
      >
        <Star size={15} className={project.starred ? "fill-amber-400" : ""} />

      </motion.div>
    </motion.div>
  );
};

export default ProjectCard;
