import { tool } from "langchain";
import * as z from "zod"

import { getTree } from "../utils/fetchFileApis.js";

const compactTree = (items = []) => {
  return items.map((item) => ({
    _id: item._id,
    parentId: item.parentId,
    name: item.name,
    type: item.type,
    language: item.language,
    extension: item.extension,

    children: compactTree(item.children || []),
  }));
};

export const fileTools = ({ projectId, userId }) => {
  const getTreeTool = tool(
    async () => {
      console.log("get-tree tool");
      const res = await getTree({ projectId, userId });
      const tree = compactTree(res);
      return JSON.stringify({
        success: true,
        tree,
      });
    },
    {
      name: "get_tree",
      description: `
Get the complete project file and folder tree.

IMPORTANT:

1. Use this when the project structure is unknown.
2. Do not repeatedly call get_tree.
3. type="folder" means folder.
4. type="file" means file.
5. Folder IDs are used as parentId.
6. NEVER call get_file with a folder ID.
7. Do not use terminal commands to inspect the project.
8. Use the exact IDs returned by this tool.

The tree contains:
_id
parentId
name
type
language
extension
children
`,
schema:z.object({})
    },
  );
};
