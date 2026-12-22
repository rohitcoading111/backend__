import { AnimatePresence, motion } from "motion/react";
import { getFileIcon } from "../utils/customizeIcon.js";
import { Check, Cross, Loader2, Save, X } from "lucide-react";
import { useState } from "react";
import { updateFile } from "../features/file.js";

const Editor = ({ activeTab, openTabs, setOpenTabs, setActiveTab }) => {
  const [saving, setSaving] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [code, setCode] = useState("");
  const handleCloseTab = (id) => {
    const result = openTabs.filter((tab) => tab._id != id);
    setOpenTabs(result);
  };
  const save = async () => {
    if (!activeTab) return;
    try {
      setSaving(true);
      await updateFile({
        name: activeTab?.name,
        content: code,
        id: activeTab._id,
      });
      setActiveTab({ ...activeTab, content: code });
      setOpenTabs((tabs) =>
        tabs.map((tab) =>
          tab._id === activeTab._id ? { ...tab, content: code } : tab,
        ),
      );
      setSaving(false);
      setJustSaved(true);
      setTimeout(() => {
        setJustSaved(false);
      }, 1500);
    } catch (error) {
      console.log(error);
      setSaving(false);
    }
  };

  const ActiveIcon = getFileIcon(activeTab?.name).icon;
  const GetActiveColor = getFileIcon(activeTab?.name).color;

  return (
    <div className="flex flex-1 flex-col bg-[#0a0a0c]">
      <div className="flex h-10 shrink-0 items-center overflow-x-auto border-b border-white/[0.06] bg-[#111113]/90">
        <AnimatePresence initial={false}>
          {openTabs.map((tab) => {
            const active = activeTab?._id == tab?._id;
            const { icon: Icon, color } = getFileIcon(tab?.name);

            return (
              <motion.div
                key={tab?._id}
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: "auto" }}
                exit={{ opacity: 0, width: 0 }}
                transition={{ duration: 0.15 }}
                onClick={() => setActiveTab(tab)}
                className={`group relative flex h-full cursor-pointer items-center gap-2 whitespace-nowrap border-r border-white/[0.05] px-3.5 transition-colors ${
                  active
                    ? "bg-[#0a0a0c] text-white"
                    : "text-zinc-500 hover:bg-white/[0.02] hover:text-zinc-300"
                }`}
              >
                <Icon className={`${color}`} size={14} />
                <span className="text-13">{tab?.name}</span>

                <button
                  onClick={() => handleCloseTab(tab._id)}
                  className="rounded p-0.5 text-zinc-500 opacity-0 hover:bg-white/10 hover:text-white group-hover:opacity-100"
                >
                  <X size={13} />
                </button>
                {active && (
                  <motion.div
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-sky-400 to-violet-400"
                    transition={{ duration: 0.2, ease: "easeOut" }}
                  />
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
      <div className="flex h-10 shrink-0 items-center gap-5 border-b border-white/[0.06] px-4">
        <div className="flex items-center gap-2 text-zinc-400">
          <ActiveIcon size={14} className={`${GetActiveColor}`} />
          <span className="text-[13px]">{activeTab?.name}</span>
        </div>
        <motion.div
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={save}
          disabled={saving}
          className="flex items-center gap-2 rounded-lg bg-gradient-to-b from-sky-500 to-sky-600 px-3 py-1.5 text-xs font-medium text-white shadow-[0_1px_0_rgba(255,255,255,0.2)_inset] transition-colors hover:from-sky-400 hover:to-sky-500 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <AnimatePresence initial={false} mode="wait">
            {saving ? (
              <motion.span
                key="saving"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-2"
              >
                <Loader2 size={13} className="animate-span" />
                Saving
              </motion.span>
            ) : justSaved ? (
              <motion.span
                key="saved"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-2"
              >
                <Check size={13} />
                Saved
              </motion.span>
            ) : (
              <motion.span
                key="save"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-2"
              >
                <Save size={13}/>
                Saved
              </motion.span>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
};

export default Editor;
