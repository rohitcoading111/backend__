import React, { useState } from "react";
import { motion } from "motion/react";
import { X } from "lucide-react";
import { createProject } from "../features/project";
import {useDispatch} from "react-redux"
import {addNewProject} from "../redux/projectSlice.js"
import {createRootFolder} from "../features/file.js"

const CreateProjectModal = ({ openModel, onClose }) => {
    const[name , setName] = useState("")
    const[description,setDescription] = useState("")
    const[loading,setLoading] = useState(false)
    const[errorMessage,setErrorMessage] = useState("")
    const dispatch = useDispatch()
   const handleCreateProject = async (e) => {
  e.preventDefault();
  if (loading || !name.trim()) return;

  setLoading(true);
  setErrorMessage("");
  try {
    const res = await createProject({ name, description });
    const project = res?.project ?? res?.data ?? res;

    if (!project?._id) {
      throw new Error("Project _id missing in createProject response");
    }

    const rootFolderResponse = await createRootFolder({
      projectId: project._id,
      projectName: project.name,
    });

    if (!rootFolderResponse?.rootFolder) {
      throw new Error("Root folder was not created");
    }

    dispatch(addNewProject(project));
    onClose();
  } catch (err) {
    console.error("Create project failed:", err);
    setErrorMessage(
      err.response?.data?.message ||
        err.message ||
        "Project or root folder could not be created"
    );
  } finally {
    setLoading(false);
  }
};
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        className="fixed inset-0 bg-black/20 backdrop-blur-sm dark:bg-black/60"
      />

      <div
        className="pointer-events-none absolute -z-10 h-[460px] w-[460px] 
        rounded-full bg-sky-300/20 blur-[130px] dark:bg-sky-500/10"
      />

      <motion.div
        initial={{
          opacity: 0,
          y: 10,
          scale: 0.98,
        }}
        animate={{
          opacity: 1,
          y: 0,
          scale: 1,
        }}
        exit={{
          opacity: 0,
          y: 10,
          scale: 0.98,
        }}
        transition={{
          duration: 0.28,
          ease: [0.16, 1, 0.3, 1],
        }}
        className="relative z-10 w-full max-w-md overflow-hidden rounded-[28px] border border-black/[0.08] bg-white/70
         shadow-[0_20px_60px_-15px_rgba(0,0,0,0.25)] backdrop-blur-2xl dark:border-white/[0.1] dark:bg-white/[0.05] dark:shadow-[0_20px_70px_-15px_rgba(0,0,0,0.7)]"
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-white/80 to-transparent dark:via-white/30" />

        <div className="flex items-center justify-between border-b border-black/6 px-7 py-6 dark:border-white/8">
          <div>
            <h2 className="text-[17px] font-semibold tracking-tight text-zinc-900 dark:text-white">
              Create Project
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Set up a new workspace in seconds
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-zinc-500 transition-colors hover:bg-black/5 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/7 dark:hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-6 px-7 py-6">
          {errorMessage && (
            <p role="alert" className="text-sm text-red-600 dark:text-red-400">
              {errorMessage}
            </p>
          )}
          <div>
            <div className="mb-2 block text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              Project Name
            </div>
            <input
            onChange={(e)=>setName(e.target.value)}
              placeholder="My Awesome Project"
              autoFocus
              className="w-full rounded-xl border border-black/8 bg-black/2 px-4 py-3 text-[15px] text-zinc-900 placeholder-zinc-400
               outline-none transition-all focus:border-sky-400/60 focus:bg-white focus:ring-4 focus:ring-sky-400/15 dark:border-white/9
               dark:bg-white/4 dark:text-white dark:placeholder-zinc-500 dark:focus:bg-white/6 dark:focus:ring-sky-400/15"
            />
          </div>

          <div>
            <div className="mb-2 block text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              Description
            </div>
            <textarea
             onChange={(e)=>setDescription(e.target.value)}
              rows={3}
              placeholder="what is the project about"
              autoFocus
              className="w-full rounded-xl border border-black/8 bg-black/2 px-4 py-3 text-[15px] text-zinc-900 placeholder-zinc-400
               outline-none transition-all focus:border-sky-400/60 focus:bg-white focus:ring-4 focus:ring-sky-400/15 dark:border-white/9
               dark:bg-white/4 dark:text-white dark:placeholder-zinc-500 dark:focus:bg-white/6 dark:focus:ring-sky-400/15"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 border-t border-black/6 px-7 py-5 dark:border-white/8">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-black/8 bg-black/2 px-5 py-2.5 text-sm font-medium
             text-zinc-700 transition-colors hover:bg-black/5 hover:text-zinc-900 dark:border-white/10
             dark:bg-white/3 dark:text-zinc-300 dark:hover:bg-white/7 dark:hover:text-white"
          >
            Cancel
          </button>

          <button
          onClick={handleCreateProject}
            type="submit"
            className="cursor-pointer rounded-xl bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white shadow-[0_8px_20px_-6px_rgba(0,0,0,0.3)] transition-all hover:bg-zinc-800 active:scale-[0.98] dark:bg-sky-500 dark:text-zinc-950 dark:font-semibold dark:shadow-[0_8px_24px_-6px_rgba(14,165,233,0.45)] dark:hover:bg-sky-400"
          >
            {loading?"Creating":"Create New Project"}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default CreateProjectModal;
