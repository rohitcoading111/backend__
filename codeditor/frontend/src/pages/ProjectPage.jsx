import React, { useEffect, useState } from "react";
import TopBar from "../components/TopBar";
import ActivityBar from "../components/ActivityBar";
import { AnimatePresence, motion } from "motion/react";
import Explorer from "../components/Explorer";
import { useParams } from "react-router-dom";
import { getProjectById } from "../features/project.js";
import { setCurrentProject } from "../redux/projectSlice.js";
import { getTree } from "../features/file.js";
import { useDispatch } from "react-redux";
import { Maximize, Minimize } from "lucide-react";

const ProjectPage = () => {
  const { id } = useParams();
  const dispatch = useDispatch();

  const [showExplorer, setShowExplorer] = useState(false);
  const [showAiChat, setShowAiChat] = useState(false);
  const [showTerminal, setShowTerminal] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [isPreviewFullScreen, setIsPreviewFullScreen] = useState(false);

  const [tree, setTree] = useState([]);
  const [mobilePane, setMobilePane] = useState("explorer");

  const handleGetProject = async () => {
    const data = await getProjectById(id);
    dispatch(setCurrentProject(data));
  };

  const loadTree = async () => {
    const data = await getTree(id);
    setTree(data);
  };

  useEffect(() => {
    handleGetProject();
    loadTree();
  }, [id]);

  return (
    <div className="relative flex h-screen flex-col overflow-hidden bg-[#0a0a0c]">
      {/* Background */}
      <div className="pointer-events-none absolute -top-40 left-1/3 h-96 w-96 rounded-full bg-sky-500/10 blur-[140px]" />
      <div className="pointer-events-none absolute -top-20 right-1/4 h-80 w-80 rounded-full bg-violet-500/10 blur-[140px]" />

      <TopBar showPreview={showPreview} setShowPreview={setShowPreview} />

      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Activity Bar - Desktop */}
        <div className="hidden shrink-0 md:block">
          <ActivityBar
            showExplorer={showExplorer}
            setShowExplorer={setShowExplorer}
            showAiChat={showAiChat}
            setShowAiChat={setShowAiChat}
            showTerminal={showTerminal}
            setShowTerminal={setShowTerminal}
          />
        </div>

        {/* Explorer */}
        <div
          className={`${
            mobilePane === "explorer" ? "flex" : "hidden"
          } w-full min-w-0 md:flex md:w-auto`}
        >
          <AnimatePresence initial={false}>
            {showExplorer && (
              <Explorer projectId={id} tree={tree} reloadTree={loadTree} />
            )}
          </AnimatePresence>
        </div>
        <div
          className={`${
            mobilePane === "editor" ? "flex" : "hidden"
          } relative w-full min-w-0 flex-1 flex-col overflow-hidden border-x border-white/[0.05] md:flex`}
        >
          <div
            className="pointer-events-none absolute right-2 top-2 z-40 flex items-center gap-1.5
             sm:right-4 sm:top-3 sm:gap-2"
          >
            {showPreview && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                type="button"
                onClick={() => setIsPreviewFullScreen((v) => !v)}
                title={
                  isPreviewFullScreen ? "Exit fullscreen" : "Fullscreen preview"
                }
                className="pointer-events-auto flex items-center justify-center rounded-lg border border-white/10 bg-[#111113]/95 p-1.5 text-zinc-400 shadow-lg shadow-black/40 backdrop-blur-sm hover:text-white sm:p-2"
              >
                {isPreviewFullScreen?<Minimize size={15} /> : <Maximize size={15} />}
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectPage;
