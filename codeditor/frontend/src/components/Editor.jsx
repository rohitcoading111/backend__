import { AnimatePresence, motion } from "motion/react";
import { getFileIcon } from "../utils/customizeIcon.js";
import { Check, Circle, Code2, Loader2, Save, X } from "lucide-react";
import { useEffect, useState } from "react";
import { updateFile } from "../features/file.js";
import MonacoEditor from "@monaco-editor/react";
import { getMonacoLanguage } from "../utils/getLanguage.js";

const Editor = ({ activeTab, openTabs = [], setOpenTabs, setActiveTab }) => {
  const [saving, setSaving] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [code, setCode] = useState("");

  useEffect(() => {
    setCode(activeTab?.content || "");
  }, [activeTab?._id, activeTab?.content]);

  const handleCloseTab = (e, id) => {
    e.stopPropagation();
    const result = openTabs.filter((tab) => tab._id !== id);
    setOpenTabs(result);

    if (activeTab?._id === id) {
      setActiveTab(result.length ? result[result.length - 1] : null);
    }
  };
  if (!activeTab) return (
  <div className='flex flex-1 flex-col items-center justify-center gap-3 bg-[#0a0a0c] text-zinc-600'>
    <div className='flex h-14 w-14 items-center justify-center rounded-2xl border border-white/[0.06] bg-white/[0.02]'>
      <Circle size={22} className="text-zinc-700" />
    </div>
    <div className='flex flex-col items-center gap-1'>
      <span className='text-sm font-medium text-zinc-400'>No File Open</span>
      <span className='text-xs text-zinc-600'>Select a file from Explorer to start editing</span>
    </div>
  </div>
)

  const handleEditorWillMount = (monaco) => {
    monaco.editor.defineTheme("vertex-dark", {
      base: "vs-dark",
      inherit: true,
      rules: [
        { token: "comment", foreground: "6b7280", fontStyle: "italic" },
        { token: "keyword", foreground: "c084fc" },
        { token: "string", foreground: "34d399" },
        { token: "number", foreground: "fb923c" },
        { token: "function", foreground: "38bdf8" },
        { token: "tag", foreground: "f472b6" },
        { token: "attribute.name", foreground: "38bdf8" },
      ],
      colors: {
        "editor.background": "#121215",
        "editorGutter.background": "#0f0f12",
        "editor.foreground": "#e4e4e7",
        "editor.lineHighlightBackground": "#ffffff06",
        "editor.lineHighlightBorder": "#ffffff08",
        "editor.selectionBackground": "#38bdf826",
        "editorLineNumber.foreground": "#52525b",
        "editorLineNumber.activeForeground": "#e4e4e7",
        "editorCursor.foreground": "#38bdf8",
        "editorIndentGuide.background": "#ffffff08",
        "editorIndentGuide.activeBackground": "#ffffff20",
        "editorWidget.background": "#18181b",
        "editorWidget.border": "#ffffff15",
      },
    });
  };

  const save = async () => {
    if (!activeTab || saving) return;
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
          tab._id === activeTab._id ? { ...tab, content: code } : tab
        )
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

  const { icon: ActiveIcon, color: GetActiveColor } =
    getFileIcon(activeTab?.name) || {};

  return (
    <div className="flex flex-1 flex-col bg-[#0c0c0e]">
      {/* Top Tabs Bar */}
      <div className="flex h-10 shrink-0 items-center overflow-x-auto border-b border-white/[0.06] bg-[#0a0a0c]">
        <AnimatePresence initial={false}>
          {openTabs.map((tab) => {
            const active = activeTab?._id === tab?._id;
            const { icon: Icon, color } = getFileIcon(tab?.name) || {};

            return (
              <motion.div
                key={tab?._id}
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: "auto" }}
                exit={{ opacity: 0, width: 0 }}
                transition={{ duration: 0.15 }}
                onClick={() => setActiveTab(tab)}
                className={`group relative flex h-full cursor-pointer items-center gap-2.5 whitespace-nowrap border-r border-white/[0.06] px-4 transition-colors ${
                  active
                    ? "bg-[#121215] font-medium text-zinc-100"
                    : "bg-transparent text-zinc-500 hover:bg-white/[0.03] hover:text-zinc-300"
                }`}
              >
                {Icon && <Icon className={color} size={14} />}
                <span className="text-[13px] tracking-tight">{tab?.name}</span>

                <button
                  onClick={(e) => handleCloseTab(e, tab._id)}
                  className={`ml-1 rounded-md p-0.5 text-zinc-500 transition-all hover:bg-white/10 hover:text-zinc-200 ${
                    active ? "opacity-70 hover:opacity-100" : "opacity-0 group-hover:opacity-100"
                  }`}
                >
                  <X size={13} />
                </button>

                {active && (
                  <motion.div
                    layoutId="activeTabIndicator"
                    className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-sky-400 via-blue-400 to-violet-400"
                    transition={{ duration: 0.2, ease: "easeOut" }}
                  />
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Editor Sub-header & Monaco Area */}
      {activeTab ? (
        <>
          <div className="flex h-10 shrink-0 items-center justify-between border-b border-white/[0.06] bg-[#121215] px-4">
            {/* Clean File Path Breadcrumb */}
            <div className="flex items-center gap-2 text-xs text-zinc-500">
              {/* <span>project</span>
              <span className="text-zinc-700">/</span> */}
              <div className="flex items-center gap-1.5 rounded-md bg-white/[0.03] px-2 py-0.5 text-zinc-300">
                {ActiveIcon && (
                  <ActiveIcon size={13} className={GetActiveColor} />
                )}
                <span className="font-medium">{activeTab?.name}</span>
              </div>
            </div>

            {/* Sleek Matching Save Button */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={save}
              disabled={saving}
              className="flex cursor-pointer items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-zinc-200 shadow-sm transition-all hover:border-sky-500/40 hover:bg-sky-500/10 hover:text-sky-400 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <AnimatePresence initial={false} mode="wait">
                {saving ? (                                
                  <motion.span
                    key="saving"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center gap-1.5 text-sky-400"
                  >
                    <Loader2 size={13} className="animate-spin" />
                    Saving...
                  </motion.span>
                ) : justSaved ? (
                  <motion.span
                    key="saved"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center gap-1.5 text-emerald-400"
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
                    className="flex items-center gap-1.5"
                  >
                    <Save size={13} />
                    Save
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          </div>

          <div className="min-h-0 flex-1 bg-[#121215]">
            <MonacoEditor
              height="100%"
              theme="vertex-dark"
              beforeMount={handleEditorWillMount}
              language={getMonacoLanguage(activeTab?.name)}
              value={code}
              onChange={(value) => setCode(value || "")}
              options={{
                fontSize: 14,
                lineHeight: 22,
                fontFamily: "'JetBrains Mono', 'Fira Code', Consolas, monospace",
                fontLigatures: true,
                automaticLayout: true,
                minimap: { enabled: false },
                wordWrap: "on",
                scrollBeyondLastLine: false,
                padding: { top: 16, bottom: 16 },
                smoothScrolling: true,
                cursorBlinking: "smooth",
                cursorSmoothCaretAnimation: "on",
                renderLineHighlight: "all",
                bracketPairColorization: { enabled: true },
                guides: { bracketPairs: true, indentation: true },
                scrollbar: {
                  verticalScrollbarSize: 6,
                  horizontalScrollbarSize: 6,
                },
                quickSuggestions: true,
                suggestOnTriggerCharacters: true,
                tabCompletion: "on",
                acceptSuggestionOnEnter: "on",
              }}
            />
          </div>
        </>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 bg-[#0e0e11] text-zinc-500">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/[0.06] bg-white/[0.02]">
            <Code2 size={22} className="text-zinc-600" />
          </div>
          <p className="text-sm text-zinc-500">
            Select a file from the explorer to start editing
          </p>
        </div>
      )}
    </div>
  );
};

export default Editor;
