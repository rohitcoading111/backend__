import File from "../models/file.models.js";
import {buildTree} from "../utils/buildTree.js"
// Helper function extension nikalne ke liye
const getFileExtension = (filename) => {
  return filename.includes(".") ? filename.split(".").pop() : "";
};

export const createRootFolder = async (req, res) => {
  try {
    const { projectId, projectName } = req.body;
    const userId = req.headers["x-user-id"];

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized: User ID is required" });
    }

    // Bug Fix: !projectName missing tha
    if (!projectId || !projectName) {
      return res.status(400).json({ message: "Project ID and project name are required" });
    }

    const existingRootFolder = await File.findOne({
      projectId,
      parentId: null,
      isDeleted: false,
    });

    // Bug Fix: !existingRootFolder ki jagah existingRootFolder check karna hai
    if (existingRootFolder) {
      return res.status(400).json({ message: "Root folder already exists" });
    }

    const rootFolder = await File.create({
      owner: userId,
      name: projectName,
      projectId,
      type: "folder",
      parentId: null,
    });

    return res.status(201).json({ rootFolder });
  } catch (error) {
    return res.status(500).json({ message: `Create root folder error: ${error.message}` });
  }
};

export const createFolder = async (req, res) => {
  try {
    const { projectId, name, parentId } = req.body;
    const userId = req.headers["x-user-id"];

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized: User ID is required" });
    }

    if (!projectId || !name || !parentId) {
      return res.status(400).json({ message: "Project ID, parent ID, and name are required" });
    }

    const exist = await File.findOne({
      name,
      projectId,
      parentId,
      isDeleted: false,
    });

    // Bug Fix: !exist ki jagah exist check karna hai
    if (exist) {
      return res.status(400).json({ message: "Folder already exists" });
    }

    const folder = await File.create({
      owner: userId,
      name,
      projectId,
      type: "folder",
      parentId,
    });

    return res.status(201).json({ folder });
  } catch (error) {
    return res.status(500).json({ message: `Create folder error: ${error.message}` });
  }
};

export const createFile = async (req, res) => {
  try {
    const { projectId, name, parentId, content = "", language = "plaintext" } = req.body;
    const userId = req.headers["x-user-id"];

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized: User ID is required" });
    }

    if (!projectId || !name || !parentId) {
      return res.status(400).json({ message: "Project ID, parent ID, and name are required" });
    }

    const exist = await File.findOne({
      name,
      projectId,
      parentId,
      isDeleted: false,
    });

    // Bug Fix: !exist ki jagah exist check karna hai
    if (exist) {
      return res.status(400).json({ message: "File already exists" });
    }

    const extension = getFileExtension(name);

    // Bug Fix: Variable ka naam 'newFile' rakha taaki Mongoose model 'File' se clash na ho
    const newFile = await File.create({
      owner: userId,
      name,
      projectId,
      type: "file",
      language,
      content,
      extension,
      size: Buffer.byteLength(content, "utf8"), // Accurate byte size
      parentId,
    });

    return res.status(201).json({ file: newFile });
  } catch (error) {
    return res.status(500).json({ message: `Create file error: ${error.message}` });
  }
};

export const updateFile = async (req, res) => {
  try {
    const { name, content } = req.body;
    const userId = req.headers["x-user-id"];

    const file = await File.findOne({
      _id: req.params.id,
      owner: userId,
      isDeleted: false,
    });

    if (!file) {
      return res.status(404).json({ message: "File not found" });
    }

    if (name) {
      // Check if another file with the same name exists in the same folder
      const duplicate = await File.findOne({
        name,
        projectId: file.projectId,
        parentId: file.parentId,
        isDeleted: false,
        _id: { $ne: file._id },
      });

      if (duplicate) {
        return res.status(400).json({ message: "A file with this name already exists here" });
      }

      file.name = name;
      // Bug Fix: Extension ko file object pe update kiya
      if (file.type === "file") {
        file.extension = getFileExtension(name);
      }
    }

    if (content !== undefined) {
      file.content = content;
      file.size = Buffer.byteLength(content, "utf8");
    }

    await file.save();
    return res.status(200).json({ file });
  } catch (error) {
    return res.status(500).json({ message: `File update error: ${error.message}` });
  }
};

export const deleteFile = async (req, res) => {
  try {
    const userId = req.headers["x-user-id"];

    // Security Fix: Owner check lagaya taaki koi aur kisi ki file delete na kar sake
    const file = await File.findOneAndUpdate(
      { _id: req.params.id, owner: userId, isDeleted: false },
      { isDeleted: true },
      { new: true }
    );

    if (!file) {
      return res.status(404).json({ message: "File or folder not found" });
    }

    return res.status(200).json({ message: "Deleted successfully", file });
  } catch (error) {
    return res.status(500).json({ message: `File delete error: ${error.message}` });
  }
};

export const getFile = async (req, res) => {
  try {
    const userId = req.headers["x-user-id"];

    const file = await File.findOne({
      _id: req.params.id,
      owner: userId,
      isDeleted: false,
    });

    if (!file) {
      return res.status(404).json({ message: "File not found" });
    }

    return res.status(200).json({ file });
  } catch (error) {
    return res.status(500).json({ message: `Get file error: ${error.message}` });
  }
};

export const getTree = async (req, res) => {
  try {
    const userId = req.headers["x-user-id"];
    const { projectId } = req.params; // Make sure route mein /:projectId likha ho

    // 1. Bug Fix: findOne ki jagah find() use karein (kyunki saari files chahiye)
    // 2. Bug Fix: Sort mein 'type: -1' pehle aayega taaki folders upar rahein
    const files = await File.find({
      projectId,
      owner: userId,
      isDeleted: false,
    }).sort({
      type: -1, // "folder" pehle, "file" baad mein
      name: 1,  // Phir A to Z sorting
    });

    // 3. Bug Fix: 'await' hata diya kyunki buildTree synchronous hai
    const tree = buildTree(files);

    return res.status(200).json({ tree });
  } catch (error) {
    return res.status(500).json({ message: `Get tree error: ${error.message}` });
  }
};
