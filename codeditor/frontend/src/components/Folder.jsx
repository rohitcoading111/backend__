
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { createPortal } from "react-dom";
import {
  ChevronRight,
  FilePlus2,
  FolderClosed,
  FolderOpen,
  FolderPlus,
  Pencil,
  Trash,
} from "lucide-react";

import getFolderColour from "../utils/customizeIcon.js";
import { getFileIcon } from "../utils/customizeIcon.js";

import {
  createFile,
  createFolder,
  deleteFile,
  updateFile,
} from "../features/file.js";

const Folder = ({ node, projectId, tree, reloadTree,openFile }) => {
  const [open, setOpen] = useState(false);

  const folderColour = getFolderColour(node.name);

  const [folderName, setFolderName] = useState("");
  const [fileName, setFileName] = useState("");
  const [creatingFolderIn, setCreatingFolderIn] = useState(null);
  const [creatingFileIn, setCreatingFileIn] = useState(null);

  const [menu, setMenu] = useState(null);

  const [renaming, setRenaming] = useState(false);
  const [renameValue, setRenameValue] = useState("");

  // Store the ID of the file/folder selected for renaming
  const [selectedNodeId, setSelectedNodeId] = useState(null);

  // Create Folder
  const handleCreateFolder = async () => {
    if (!folderName.trim()) return;

    await createFolder({
      projectId,
      name: folderName,
      parentId: node._id,
    });

    await reloadTree();
  };

  // Create File
  const handleCreateFile = async () => {
    if (!fileName.trim()) return;
    const lang = fileName.split(".").pop()
    await createFile({
      projectId,
      name: fileName,
      parentId: node._id,
      language:lang
    });

    await reloadTree();
  };

  // Rename Folder
  const handleRenameFolder = async (folderId) => {
    if (!folderId || !renameValue.trim()) return;                            

    await updateFile({
      name: renameValue,
      id: folderId,
      content: node?.content,
    });

    await reloadTree();
  };

  // Rename File
  const handleRenameFile = async (fileId) => {
    if (!fileId || !renameValue.trim()) return;

    await updateFile({
      name: renameValue,
      id: fileId,
      content: node?.content,
    });

    await reloadTree();
  };

  // Delete
  const handleDelete = async () => {
    await deleteFile(node?._id);
    await reloadTree();
  };

  // Show New Folder Input
  const handleNewFolder = (folder) => {
    setCreatingFolderIn(folder._id);
    setCreatingFileIn(null);
  };

  // Show New File Input
  const handleNewFile = (folder) => {
    setCreatingFileIn(folder._id);
    setCreatingFolderIn(null);
  };

  // =========================
  // FILE UI
  // =========================

  if (node.type === "file") {
    const { icon: Icon, color } = getFileIcon(node.name);

    return (
      <div className="relative">
        <motion.div
          onClick={()=>openFile(node)}
          whileHover={{ x: 2 }}
          transition={{ duration: 0.15, ease: "easeOut" }}
          className="group flex items-center justify-between py-1.5 px-2 rounded-lg hover:bg-white/[0.05] transition-colors"
          onContextMenu={(e) => {
            e.preventDefault();
            setMenu({ x: e.clientX, y: e.clientY });
          }}
        >
          <div
            className="flex min-w-0 flex-1 cursor-pointer items-center gap-1.5"
            onClick={() => setOpen(!open)}
          >
            <Icon size={13} className={`shrink-0 ${color}`} />

            <span className="truncate text-[13px] text-zinc-300 transition-colors group-hover:text-white">
              {node?.name}
            </span>
          </div>
        </motion.div>

        {/* File Context Menu */}
        {typeof document !== "undefined" &&
          createPortal(
            <AnimatePresence>
              {menu && (
                <>
                  <motion.div
                    className="fixed inset-0 z-[9998]"
                    onClick={() => setMenu(null)}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      setMenu(null);
                    }}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  />

                  <motion.div
                    initial={{ opacity: 0, scale: 0.96, y: -6 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96, y: -6 }}
                    transition={{ duration: 0.14, ease: "easeOut" }}
                    className="fixed z-[9999] w-52 rounded-xl border border-white/[0.08] bg-[#17171a]/95 py-1.5 shadow-2xl shadow-black/50 backdrop-blur-xl"
                    style={{ left: menu.x, top: menu.y }}
                  >
                    {/* Rename Button */}
                    <button
                      className="group mx-1 flex w-[calc(100%-8px)] items-center gap-2.5 rounded-md px-3 py-1.5 text-left text-[13px] text-zinc-300 transition-colors hover:bg-white/[0.06] hover:text-white"
                      onClick={() => {
                        setMenu(null);

                        // Step 1: Select current file ID
                        setSelectedNodeId(node._id);

                        // Step 2: Clear previous input
                        setRenameValue("");

                        // Step 3: Show rename input
                        setRenaming(true);
                      }}
                    >
                      <Pencil
                        size={14}
                        className="text-zinc-400 transition-colors group-hover:text-violet-400"
                      />
                      Rename
                    </button>

                    {/* Delete Button */}
                    <button
                      className="group mx-1 flex w-[calc(100%-8px)] items-center gap-2.5 rounded-md px-3 py-1.5 text-left text-[13px] text-red-400/90 transition-colors hover:bg-red-500/10 hover:text-red-400"
                      onClick={() => {
                        setMenu(null);
                        handleDelete();
                      }}
                    >
                      <Trash
                        size={14}
                        className="text-red-400/75 transition-colors group-hover:text-red-400"
                      />
                      Delete
                    </button>
                  </motion.div>
                </>
              )}
            </AnimatePresence>,
            document.body
          )}

        {/* File Rename Input */}
        {renaming && (
          <div className="py-1 pl-1">
            <motion.input
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              autoFocus
              value={renameValue}
              placeholder={node?.name}
              className="w-full rounded-md border border-white/[0.1] bg-white/[0.04] px-2.5 py-1.5 text-[13px] text-white placeholder-zinc-500 outline-none transition-all focus:border-sky-400/50 focus:ring-2 focus:ring-sky-400/15"
              onChange={(e) => setRenameValue(e.target.value)}
              onKeyDown={async (e) => {
                if (e.key === "Enter") {
                  // Pass selected file ID explicitly
                  await handleRenameFile(selectedNodeId);

                  setRenameValue("");
                  setSelectedNodeId(null);
                  setRenaming(false);
                }

                if (e.key === "Escape") {
                  setRenameValue("");
                  setSelectedNodeId(null);
                  setRenaming(false);
                }
              }}
            />
          </div>
        )}
      </div>
    );
  }

  // =========================
  // FOLDER UI
  // =========================

  else {
    return (
      <div className="relative">
        <motion.div
          whileHover={{ x: 2 }}
          transition={{ duration: 0.15, ease: "easeOut" }}
          className="group flex items-center justify-between py-1.5 px-2 rounded-lg hover:bg-white/[0.05] transition-colors"
          onContextMenu={(e) => {
            e.preventDefault();
            setMenu({ x: e.clientX, y: e.clientY });
          }}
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
              <FolderOpen
                size={16}
                className={`shrink-0 ${folderColour}`}
              />
            ) : (
              <FolderClosed
                size={16}
                className={`shrink-0 ${folderColour}`}
              />
            )}

            <span className="truncate text-[13px] text-zinc-300 transition-colors group-hover:text-white">
              {node?.name}
            </span>
          </div>

          {/* Quick Create Buttons */}
          <div className="hidden items-center gap-0.5 group-hover:flex">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.92 }}
              className="rounded-md p-1 text-zinc-500 hover:bg-white/10 hover:text-white"
              onClick={(e) => {
                e.stopPropagation();
                handleNewFile(node);
                setOpen(true);
              }}
            >
              <FilePlus2 size={13} />
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.92 }}
              className="rounded-md p-1 text-zinc-500 hover:bg-white/10 hover:text-white"
              onClick={(e) => {
                e.stopPropagation();
                handleNewFolder(node);
                setOpen(true);
              }}
            >
              <FolderPlus size={13} />
            </motion.button>
          </div>
        </motion.div>

        {/* Folder Context Menu */}
        {typeof document !== "undefined" &&
          createPortal(
            <AnimatePresence>
              {menu && (
                <>
                  <motion.div
                    className="fixed inset-0 z-[9998]"
                    onClick={() => setMenu(null)}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      setMenu(null);
                    }}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  />

                  <motion.div
                    initial={{ opacity: 0, scale: 0.96, y: -6 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96, y: -6 }}
                    transition={{ duration: 0.14, ease: "easeOut" }}
                    className="fixed z-[9999] w-52 rounded-xl border border-white/[0.08] bg-[#17171a]/95 py-1.5 shadow-2xl shadow-black/50 backdrop-blur-xl"
                    style={{ left: menu.x, top: menu.y }}
                  >
                    {/* New File */}
                    <button
                      className="group mx-1 flex w-[calc(100%-8px)] items-center gap-2.5 rounded-md px-3 py-1.5 text-left text-[13px] text-zinc-300 transition-colors hover:bg-white/[0.06] hover:text-white"
                      onClick={() => {
                        setMenu(null);
                        handleNewFile(node);
                        setOpen(true);
                      }}
                    >
                      <FilePlus2
                        size={14}
                        className="text-zinc-400 transition-colors group-hover:text-sky-400"
                      />
                      New File
                    </button>

                    {/* New Folder */}
                    <button
                      className="group mx-1 flex w-[calc(100%-8px)] items-center gap-2.5 rounded-md px-3 py-1.5 text-left text-[13px] text-zinc-300 transition-colors hover:bg-white/[0.06] hover:text-white"
                      onClick={() => {
                        setMenu(null);
                        handleNewFolder(node);
                        setOpen(true);
                      }}
                    >
                      <FolderPlus
                        size={14}
                        className="text-zinc-400 transition-colors group-hover:text-amber-400"
                      />
                      New Folder
                    </button>

                    <div className="my-1 h-px bg-white/[0.08]" />

                    {/* Rename Folder */}
                    <button
                      className="group mx-1 flex w-[calc(100%-8px)] items-center gap-2.5 rounded-md px-3 py-1.5 text-left text-[13px] text-zinc-300 transition-colors hover:bg-white/[0.06] hover:text-white"
                      onClick={() => {
                        setMenu(null);
                        setSelectedNodeId(node._id);
                        setRenameValue("");
                        setRenaming(true);
                      }}
                    >
                      <Pencil
                        size={14}
                        className="text-zinc-400 transition-colors group-hover:text-violet-400"
                      />
                      Rename
                    </button>

                    {/* Delete Folder */}
                    {node.parentId !== null && (
                      <button
                        className="group mx-1 flex w-[calc(100%-8px)] items-center gap-2.5 rounded-md px-3 py-1.5 text-left text-[13px] text-red-400/90 transition-colors hover:bg-red-500/10 hover:text-red-400"
                        onClick={() => {
                          setMenu(null);
                          handleDelete();
                        }}
                      >
                        <Trash
                          size={14}
                          className="text-red-400/75 transition-colors group-hover:text-red-400"
                        />
                        Delete
                      </button>
                    )}
                  </motion.div>
                </>
              )}
            </AnimatePresence>,
            document.body
          )}

        {/* Recursive Children */}
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            className="ml-5 overflow-hidden border-l border-white/[0.05] pl-1"
          >
            {node.children?.map((child) => (
              <Folder
                openFile={openFile}
                key={child._id}
                node={child}
                projectId={projectId}
                tree={tree}
                reloadTree={reloadTree}
              />
            ))}
          </motion.div>
        )}

        {/* Create Folder Input */}
        {creatingFolderIn === node._id && (
          <div className="py-1 pl-1">
            <motion.input
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              autoFocus
              value={folderName}
              placeholder="Folder Name"
              className="w-full rounded-md border border-white/[0.1] bg-white/[0.04] px-2.5 py-1.5 text-[13px] text-white placeholder-zinc-500 outline-none transition-all focus:border-sky-400/50 focus:ring-2 focus:ring-sky-400/15"
              onChange={(e) => setFolderName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleCreateFolder();
                  setFolderName("");
                  setCreatingFolderIn(null);
                }

                if (e.key === "Escape") {
                  setFolderName("");
                  setCreatingFolderIn(null);
                }
              }}
            />
          </div>
        )}

        {/* Create File Input */}
        {creatingFileIn === node._id && (
          <div className="py-1 pl-1">
            <motion.input
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              autoFocus
              value={fileName}
              placeholder="File"
              className="w-full rounded-md border border-white/[0.1] bg-white/[0.04] px-2.5 py-1.5 text-[13px] text-white placeholder-zinc-500 outline-none transition-all focus:border-sky-400/50 focus:ring-2 focus:ring-sky-400/15"
              onChange={(e) => setFileName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleCreateFile();
                  setFileName("");
                  setCreatingFileIn(null);
                }

                if (e.key === "Escape") {
                  setFileName("");
                  setCreatingFileIn(null);
                }
              }}
            />
          </div>
        )}

        {/* Rename Folder Input */}
        {renaming && (
          <div className="py-1 pl-1">
            <motion.input
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              autoFocus
              value={renameValue}
              placeholder={node?.name}
              className="w-full rounded-md border border-white/[0.1] bg-white/[0.04] px-2.5 py-1.5 text-[13px] text-white placeholder-zinc-500 outline-none transition-all focus:border-sky-400/50 focus:ring-2 focus:ring-sky-400/15"
              onChange={(e) => setRenameValue(e.target.value)}
              onKeyDown={async (e) => {
                if (e.key === "Enter") {
                  // Pass selected folder ID explicitly
                  await handleRenameFolder(selectedNodeId);

                  setRenameValue("");
                  setSelectedNodeId(null);
                  setRenaming(false);
                }

                if (e.key === "Escape") {
                  setRenameValue("");
                  setSelectedNodeId(null);
                  setRenaming(false);
                }
              }}
            />
          </div>
        )}
      </div>
    );
  }
};

export default Folder;
