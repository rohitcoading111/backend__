import { motion } from "motion/react";
import { useState } from "react";
import { ChevronRight, FilePlus, FolderClosed, FolderOpen, FolderPlus } from "lucide-react";
import getFolderColour from "../utils/customizeIcon.js";
import { createFile, createFolder } from "../features/file.js";
const Folder = ({ node, projectId, tree, reloadTree }) => {
  const [open, setOpen] = useState(false);
  const folderColour = getFolderColour(node.name);
  const [folderName, setFolderName] = useState(node?.name);
  const [fileName, setFileName] = useState(node?.name);
  const [creatingFolderIn,setCreatingFolderIn] = useState(null)
  const [creatingFileIn,setCreatingFileIn] = useState(null)

  const handleCreateFolder = async () => {
    const data = await createFolder({
      projectId,
      name: folderName,
      parentId: node._id,
    });
    await reloadTree();
  };

  const handleCreateFile = async () => {
    const data = await createFile({
      projectId,
      name: fileName,
      parentId: node._id,
    });
    await reloadTree();
  };

  const handleNewFolder = async (folder)=>{
    setCreatingFolderIn(folder._id);
    setCreatingFileIn(null)
  }
  
  const handleNewFile = async (folder)=>{
    setCreatingFileIn(folder._id);
    setCreatingFolderIn(null)
  }
  return (
    <div className="relative">
      <motion.div
        whileHover={{ x: 2 }}
        transition={{ duration: 0.15, ease: "easeOut" }}
        className="group flex items-center justify-between py-1.5 px-2 rounded-lg hover:bg-white/[0.05] transition-colors"
      >
        <div
          className="flex min-w-0 flex-1 cursor-pointer items-center gap-1.5"
          onClick={() => setOpen(!open)}
        >
          <motion.div
            animate={{ rotate: open ? 90 : 0 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="shrink-0"
          >
            <ChevronRight />
          </motion.div>

          {open ? (
            <FolderOpen size={16} className={`shrink-0 ${folderColour}`} />
          ) : (
            <FolderClosed size={16} className={`shrink-0 ${folderColour}`} />
          )}
          <span className="truncate text-[13px] text-zinc-300 transition-colors group-hover:text-white">
            {node?.name}
          </span>
        </div>

        <div className="hidden items-center gap-0.5 group-hover:flex">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.92 }}
            className="rounded-md p-1 text-zinc-500 hover:bg-white/10 hover:text-white"
            onClick={(e) => {
              e.stopPropagation();
              setOpen(true);
            }}
          >
            <FilePlus size={13} />
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.92 }}
            className="rounded-md p-1 text-zinc-500 hover:bg-white/10 hover:text-white"
            onClick={(e) => {
              e.stopPropagation();
              setOpen(true);
            }}
          >
            <FolderPlus size={13} />
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
};

export default Folder;
