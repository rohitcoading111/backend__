import express from "express";
import config from "./config/config.js";
import connectDb from "./config/db.js";
import { Server } from "socket.io";
import os from "os";
import http from "http";
import path from "path";
import fs from "fs/promises";
import pty from "node-pty";

const app = express();
app.use(express.json());

const port = config.PORT || 8005;
const server = http.createServer(app);

const fileServiceUrl = config.FILE_SERVICE_URL;

// Har project ke temporary files yahan sync honge (e.g., Temp/vertex-ai/1234)
const WORKSPACE_ROOT = path.join(os.tmpdir(), "vertex-ai");

// OS ke hisaab se terminal shell choose karna
const SHELL = process.platform === "win32" ? "powershell.exe" : "bash";

const io = new Server(server, {
  cors: {
    origin: true,
    credentials: true,
  },
});

const sessions = new Map();

const send = (socket, data) => {
  if (!socket.connected) {
    return;
  }
  socket.emit("terminal:data", String(data || " "));
};

// Path traversal rokne ke liye file/folder naam validate karna
const safeName = (name) => {
  if (
    !name ||
    name === "." ||
    name === ".." ||
    name.includes("/") ||
    name.includes("\\")
  ) {
    throw new Error(`Invalid file/folder name: ${name}`);
  }
  return name;
};

const workspace = (projectId) => {
  return path.join(WORKSPACE_ROOT, String(projectId));
};

const normaliseCols = (cols) => {
  const value = Number(cols);
  if (!Number.isFinite(value)) return 80;
  return Math.max(20, Math.min(Math.floor(value), 500));
};

const normaliseRows = (rows) => {
  const value = Number(rows);
  if (!Number.isFinite(value)) return 30;
  return Math.max(5, Math.min(Math.floor(value), 200));
};

// File service se project ka tree fetch karna
const getTree = async (projectId, userId) => {
  const url = `${fileServiceUrl}/tree/${projectId}`;
  const res = await fetch(url, {
    headers: {
      "x-user-id": String(userId),
    },
  });

  const text = await res.text();
  let data = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { message: text };
  }

  if (!res.ok) {
    throw new Error(data?.message || `file service returned ${res.status}`);
  }

  if (Array.isArray(data)) return data;
  if (Array.isArray(data.tree)) return data.tree;
  if (Array.isArray(data.files)) return data.files;
  if (Array.isArray(data.data)) return data.data;

  return [];
};

// Agar tree node me content missing ho toh single file endpoint se fetch karna
const fetchFileContent = async (fileId, userId) => {
  if (!fileId) return "";
  try {
    const res = await fetch(`${fileServiceUrl}/${fileId}`, {
      headers: {
        "x-user-id": String(userId),
      },
    });
    if (!res.ok) return "";
    const data = await res.json();
    return data?.content ?? data?.file?.content ?? data?.data?.content ?? "";
  } catch {
    return "";
  }
};

// Recursively folders aur files disk par write karna
const writeNodes = async (nodes, directory, userId) => {
  if (!Array.isArray(nodes)) return;

  for (const node of nodes) {
    if (!node?.name) continue;
    const name = safeName(node.name);
    const target = path.join(directory, name);

    const nodeType = String(node.type || "").toLowerCase();
    // Sirf explicit folder ko hi folder maano (empty children array wali file ko nahi)
    const isFolder =
      nodeType === "folder" ||
      nodeType === "directory" ||
      node.isFolder === true;

    if (isFolder) {
      await fs.mkdir(target, { recursive: true });
      await writeNodes(node.children || [], target, userId);
      continue;
    }

    // Agar pehle galti se file ke naam ka folder ban gaya tha toh use remove karein
    try {
      const stat = await fs.lstat(target);
      if (stat.isDirectory()) {
        await fs.rm(target, { recursive: true, force: true });
      }
    } catch {}

    // File write karna
    await fs.mkdir(path.dirname(target), { recursive: true });
    let content = node.content;
    if (content === undefined || content === null) {
      content = await fetchFileContent(node._id || node.id, userId);
    }
    await fs.writeFile(target, String(content ?? ""), "utf8");
    console.log(`[SYNC] Wrote file: ${target}`);
  }
};

// File service tree ko local workspace folder me sync karna
const syncProject = async (projectId, userId) => {
  const tree = await getTree(projectId, userId);
  console.log(`[SYNC] Project ${projectId} tree items count:`, tree.length);

  const root = workspace(projectId);
  await fs.mkdir(root, { recursive: true });

  const firstType = String(tree[0]?.type || "").toLowerCase();
  if (
    tree.length === 1 &&
    (firstType === "folder" ||
      firstType === "directory" ||
      tree[0]?.isFolder === true)
  ) {
    await writeNodes(tree[0].children || [], root, userId);
  } else {
    await writeNodes(tree, root, userId);
  }

  return {
    tree,
    root,
  };
};

// Socket.IO connection lifecycle
io.on("connection", (socket) => {
  console.log("Terminal connected:", socket?.id);

  socket.on("terminal:init", async ({ projectId, userId, cols = 80, rows = 30 }) => {
    try {
      console.log("Terminal initializing for project:", projectId);
      projectId = String(projectId || "");
      userId = String(userId || "");

      if (!projectId || !userId) {
        throw new Error("projectId and userId are required");
      }

      const existingSession = sessions.get(socket.id);
      if (existingSession) {
        try {
          existingSession.ptyProcess.kill();
        } catch {}
        sessions.delete(socket.id);
      }

      cols = normaliseCols(cols);
      rows = normaliseRows(rows);

      // Project files sync karke PTY spawn karna
      const { root } = await syncProject(projectId, userId);

      const ptyProcess = pty.spawn(SHELL, [], {
        name: "xterm-256color",
        cols,
        rows,
        cwd: root,
        env: {
          ...process.env,
          FORCE_COLOR: "1",
        },
      });

      ptyProcess.onData((data) => {
        send(socket, data);
      });

      ptyProcess.onExit(({ exitCode }) => {
        send(socket, `\r\n\x1b[90m[shell exited: ${exitCode}]\x1b[0m\r\n`);
        const session = sessions.get(socket.id);
        if (session?.ptyProcess === ptyProcess) {
          sessions.delete(socket.id);
        }
      });

      sessions.set(socket.id, {
        projectId,
        userId,
        cwd: root,
        ptyProcess,
      });

      socket.emit("terminal:ready", { cols, rows });
    } catch (error) {
      console.error("Terminal init error:", error);
      send(socket, `\r\n\x1b[31m${error.message}\x1b[0m\r\n`);
    }
  });

  socket.on("terminal:write", (data) => {
    const session = sessions.get(socket.id);
    if (!session) return;
    session.ptyProcess.write(String(data));
  });

  socket.on("terminal:resize", ({ cols, rows }) => {
    const session = sessions.get(socket.id);
    if (!session) return;

    cols = Number(cols);
    rows = Number(rows);
    if (!Number.isFinite(cols) || !Number.isFinite(rows)) return;

    cols = normaliseCols(cols);
    rows = normaliseRows(rows);
    session.ptyProcess.resize(cols, rows);
  });

  // Frontend/AI se manual workspace sync trigger karne ke liye
  socket.on("terminal:sync", async ({ projectId, userId }) => {
    try {
      if (!projectId || !userId) return;
      await syncProject(String(projectId), String(userId));
    } catch (error) {
      console.error("Socket sync error:", error);
    }
  });

  socket.on("disconnect", () => {
    console.log("Terminal disconnected:", socket?.id);
    const session = sessions.get(socket.id);
    if (session) {
      try {
        session.ptyProcess.kill();
      } catch {}
      sessions.delete(socket.id);
    }
  });
});

// HTTP endpoint taaki AI service ya File service file create/update par sync kar sake
app.post("/sync/:projectId", async (req, res) => {
  try {
    const { projectId } = req.params;
    const userId = req.body?.userId || req.headers["x-user-id"];
    if (!projectId || !userId) {
      return res
        .status(400)
        .json({ success: false, message: "projectId and userId are required" });
    }
    const { root } = await syncProject(projectId, userId);
    return res.json({ success: true, root });
  } catch (error) {
    console.error("HTTP sync error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

// Health check endpoint
app.get("/health", (req, res) => {
  return res.json({
    success: true,
    service: "terminal",
  });
});

connectDb();
server.listen(port, () => {
  console.log(`Terminal server listening on port ${port}`);
});
