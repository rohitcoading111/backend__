import { FileText, FolderClosed } from "lucide-react";

const Folder = ({ node }) => {
  return (
    <div className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm text-zinc-300">
      {node.type === "folder" ? (
        <FolderClosed size={15} className="shrink-0 text-sky-400" />
      ) : (
        <FileText size={15} className="shrink-0 text-zinc-500" />
      )}
      <span className="truncate">{node.name}</span>
    </div>
  )
}

export default Folder
