import { tool } from "langchain";
import * as z from "zod";

import { createFolder, getFile, getTree } from "../utils/fetchFileApis.js";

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
  const geTreeTool = tool(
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
      schema: z.object({}),
    },
  );

  const getFileTool = tool(
    async ({ fileId }) => {
      console.log("get-file tool");
      const file = await getFile({ userId, id: fileId });
      if (file && file.type == "folder") {
        console.log("get file blocked ");
        return JSON.stringify({
          success: false,
          error: "The provided ID belongs to a folder , not a file.",
          instruction:
            "Do not call get_file for folders. Use the folder ID asa parent",
        });
      }
      if (!file) {
        console.log("file not found");
        return JSON.stringify({
          success: false,
          error: "file not found",
        });
      }
      return JSON.stringify({
        success: true,
        file: {
          _id: file._id,
          name: file.name,
          type: file.type,
          content: file.content || "",
          language: file.language,
          extension: file.extension,
          parentId: file.parentId,
        },
      });
    },
    {
      name: "get_file",
      description: `
Read an EXISTING FILE before modifying it.

STRICT RULES:

1. fileId must belong to a file.
2. NEVER pass a folder ID.
3. Use exact file ID from get_tree.
4. Call this before update_file.
5. Do not call this for newly created files unless necessary.
6. Do not call this repeatedly for the same file.

The response contains the complete file content.
`,

      schema: z.object({
        fileId:z.string()
      }),
    },
  );

  const createFolderTool = tool(
    async ({ name,parentId }) => {
      console.log("create-folder tool");
      const file = await createFolder({projectId,userId,name,parentId });
      return JSON.stringify({
        success: true,
        operation:"folder_created",
        folder: {
          _id: folder._id,
          name: folder.name,
          type: folder.type,
          parentId: folder.parentId,
        },
      });
    },
    {
      name: "create_folder",
description: `
Create a new folder.

RULES:

1. Create parent folders first.
2. Use exact parentId from get_tree.
3. Never create duplicate folders.
4. A folder directly inside another folder must use that folder's ID as parentId.
5. After creation continue with the remaining files.
6. Do not call get_tree again just to verify the folder.
`,


      schema: z.object({
        name:z.string(),
        parentId:z.string().nullable()
      }),
    },
  );
};
 