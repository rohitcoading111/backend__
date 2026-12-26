import { useEffect, useState } from "react";
import TopBar from "../components/TopBar";
import Preview from "../components/Preview.jsx";
import Editor from "../components/Editor.jsx";
import ActivityBar from "../components/ActivityBar";
import { AnimatePresence, motion } from "motion/react";
import Explorer from "../components/Explorer";
import { useParams } from "react-router-dom";
import { getProjectById } from "../features/project.js";
import { setCurrentProject } from "../redux/projectSlice.js";
import { getTree } from "../features/file.js";
import { useDispatch } from "react-redux";
import {
  Bot,
  Code2,
  Eye,
  Files,
  Maximize,
  Minimize,
  TerminalSquare,
} from "lucide-react";
import BottomPannel from "../components/BottomPannel.jsx";
import AiChat from "../components/AiChat.jsx";

const ProjectPage = () => {
  const { id } = useParams();
  const dispatch = useDispatch();

  const [showExplorer, setShowExplorer] = useState(false);
  const [showAiChat, setShowAiChat] = useState(false);
  const [showTerminal, setShowTerminal] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [isPreviewFullScreen, setIsPreviewFullScreen] = useState(false);
  const [openTabs, setOpenTabs] = useState([]);
  const [activeTab, setActiveTab] = useState(null);
  const [tree, setTree] = useState([]);
  const [mobilePane, setMobilePane] = useState("explorer");
  const [showBottemPannel, setShowBottemPannel] = useState(false);

  const handleGetProject = async () => {
    const data = await getProjectById(id);
    dispatch(setCurrentProject(data));
  };

  const loadTree = async () => {
    const data = await getTree(id);
    setTree(data);
  };

  const openFile = (file) => {
    const exist = openTabs.find((tab) => tab._id == file._id);
    if (!exist) setOpenTabs((prev) => [...prev, file]);
    setActiveTab(file);
    setShowPreview(false);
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
            showTerminal={showBottemPannel}
            setShowTerminal={setShowBottemPannel}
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
              <Explorer
                projectId={id}
                tree={tree}
                reloadTree={loadTree}
                openFile={openFile}
              />
            )}
          </AnimatePresence>
        </div>
        <div
          className={`${
            mobilePane === "editor" ? "flex" : "hidden"
          } relative flex w-full min-w-0 flex-1 flex-col overflow-hidden border-x border-white/[0.05] md:flex`}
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
                {isPreviewFullScreen ? (
                  <Minimize size={15} />
                ) : (
                  <Maximize size={15} />
                )}
              </motion.div>
            )}
            <div className="pointer-events-auto flex items-center gap-0.5 rounded-lg border border-white/10 bg-[#111113]/95 p-1 shadow-lg shadow-black/40 backdrop-blur">
              <button
                onClick={() => {
                  setShowPreview(false);
                  setIsPreviewFullScreen(false);
                }}
                className={`relative flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-semibold transition-colors sm:px-3 sm:py-1.5 sm:text-xs ${
                  !showPreview
                    ? "text-white"
                    : "text-zinc-500 hover:text-zinc-300"
                }`}
              >
                {!showPreview && (
                  <motion.div
                    layoutId="activeTogglePill"
                    className="absolute inset-0 rounded-md bg-gradient-to-b from-zinc-700 to-zinc-800"
                    transition={{ type: "spring", duration: 0.4, bounce: 0.15 }}
                  />
                )}
                <Code2 size={13} className="relative z-10" />
                <span className="relative z-10 hidden sm:inline">Editor</span>
              </button>

              <button
                onClick={() => setShowPreview(true)}
                className={`relative flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-semibold transition-colors sm:px-3 sm:py-1.5 sm:text-xs ${
                  showPreview
                    ? "text-white"
                    : "text-zinc-500 hover:text-zinc-300"
                }`}
              >
                {showPreview && (
                  <motion.div
                    layoutId="activeTogglePill"
                    className="absolute inset-0 rounded-md bg-gradient-to-b from-zinc-700 to-zinc-800"
                    transition={{ type: "spring", duration: 0.4, bounce: 0.15 }}
                  />
                )}
                <Eye size={13} className="relative z-10" />
                <span className="relative z-10 hidden sm:inline">Preview</span>
              </button>
            </div>
          </div>

          <div className="flex h-full w-full min-h-0 flex-1 overflow-hidden">
            {showPreview ? (
              <Preview tree={tree} />
            ) : (
              <Editor
                activeTab={activeTab}
                openTabs={openTabs}
                setOpenTabs={setOpenTabs}
                setActiveTab={setActiveTab}
              />
            )}
          </div>
          <AnimatePresence>
            {showPreview && isPreviewFullScreen && (
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.18, ease: "easeOut" }}
                className="fixed inset-0 z-50 flex flex-col bg-[#0f172a]"
              >
                <Preview tree={tree} />
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  type="button"
                  onClick={() => setIsPreviewFullScreen(false)}
                  title="Exit fullscreen"
                  className="absolute right-2 top-2 z-110 flex items-center gap-1.5 rounded-lg
                border border-white/10 bg-[#111113]/95 px-2.5 py-1.5 text-[11px] 
                font-medium text-zinc-300 shadow-lg shadow-black/40 backdrop-blur hover:text-white sm:right-4 sm:top-3 sm:px-3 sm:text-xs"
                >
                  <Minimize size={15} />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {showBottemPannel && (
              <div className="max-h-[45vh] md:max-h-none">
                <BottomPannel
                  projectId={id}
                  onClose={() => setShowBottemPannel(false)}
                />
              </div>
            )}
          </AnimatePresence>
        </div>
        <div
          className={`${mobilePane === "chat" ? "flex" : "hidden"} w-full md:flex md:w-auto`}
        >
          <AnimatePresence initial={false}>
            {showAiChat && (
              <motion.div>
                <AiChat reloadTree={loadTree}  projectId={id} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      <div className="flex items-center justify-around border-t border-white/[0.06] bg-[#0f0f12] py-2 md:hidden">
        <button
          onClick={(p) => {
            setMobilePane("explorer");
            setShowExplorer((p) => !p);
          }}
          className={`flex flex-col items-center gap-1 px-4 py-1 text-[11px] font-medium transition-colors ${
            mobilePane === "explorer" ? "text-white" : "text-zinc-500"
          }`}
        >
          <Files size={18} />
          Files
        </button>

        <button
          onClick={(p) => {
            setMobilePane("editor");
          }}
          className={`flex flex-col items-center gap-1 px-4 py-1 text-[11px] font-medium transition-colors ${
            mobilePane === "editor" ? "text-white" : "text-zinc-500"
          }`}
        >
          <Code2 size={18} />
          Editor
        </button>

        <button
          onClick={(p) => {
            setMobilePane("chat");
            setShowAiChat((p) => !p);
          }}
          className={`flex flex-col items-center gap-1 px-4 py-1 text-[11px] font-medium transition-colors ${
            mobilePane === "chat" ? "text-white" : "text-zinc-500"
          }`}
        >
          <Bot size={18} />
          Editor
        </button>

        <button
          onClick={() => {
            setShowBottemPannel((prev) => {
              const next = !prev;
              if (next) setMobilePane("editor");
              return next;
            });
          }}
          className={`flex flex-col items-center gap-1 px-4 py-1 text-[11px] font-medium transition-colors ${
            showBottemPannel ? "text-white" : "text-zinc-500"
          }`}
        >
          <TerminalSquare size={18} />
          Terminal
        </button>
      </div>
    </div>
  );
};

export default ProjectPage;
