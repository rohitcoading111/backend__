import express from "express";
import config from "./config/config.js";
import connectDb from "./config/db.js";
import { Server } from "socket.io";
import os from "os";
import http from "http";
import path from "path";
import fs from "fs/promises";
import pty from "node-pty";
// Note: 'cwd' yahan unused tha; agar zaroorat na ho toh remove kar sakte ho (logic same rakhne ke liye chhod diya hai)
import { cwd } from "process";

const app = express();
app.use(express.json());

const port = config.PORT || 8005;
const server = http.createServer(app);

const fileServiceUrl = config.FILE_SERVICE_URL;

// Har project ke temporary files yahan sync honge (e.g., /tmp/vertex-ai/1234)
const WORKSPACE_ROOT = path.join(os.tmpdir(), "vertex-ai");

// OS ke hisaab se terminal shell choose karna
const SHELL = process.platform === "win32" ? "powershell.exe" : "bash";

// Socket.IO server ko HTTP server ke saath attach kiya aur CORS allow kiya
const io = new Server(server, {
  cors: {
    origin: true,
    credentials: true,
  },
});

// Active terminal sessions store karne ke liye (key: socket.id, value: session object)
const sessions = new Map();

// Socket connected ho tabhi client ko terminal output bhejna
const send = (socket, data) => {
  if (!socket.connected) {
    return;
  }
  socket.emit("terminal:data", String(data || " "));
};

// Path traversal rokne ke liye file/folder naam validate karna aur return karna
const safeName = (name) => {
  if (
    !name ||
    name === "." ||
    name === ".." ||
    name.includes("/") ||
    name.includes("\\")
  ) {
    throw new Error("invalid file folder name");
  }
  return name; // FIX: pehle return missing tha, isliye undefined milta tha
};

// Project ke liye workspace folder path banana
const workspace = (projectId) => {
  return path.join(WORKSPACE_ROOT, String(projectId));
};

// Terminal columns ko safe range (20-500) me clamp karna
const normaliseCols = (cols) => {
  const value = Number(cols);
  if (!Number.isFinite(value)) {
    return 80;
  }
  return Math.max(20, Math.min(Math.floor(value), 500));
};

// Terminal rows ko safe range (5-200) me clamp karna
const normaliseRows = (rows) => {
  const value = Number(rows);
  if (!Number.isFinite(value)) {
    return 30;
  }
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
  } catch (error) {
    data = { message: text };
  }

  if (!res.ok) {
    throw new Error(data?.message || `file service returned ${res.status}`);
  }

  return Array.isArray(data.tree) ? data.tree : [];
};

// Recursively folders aur files disk par write karna
const writeNodes = async (nodes, directory) => {
  if (!Array.isArray(nodes)) return;

  for (const node of nodes) {
    const name = safeName(node?.name); // FIX: pehle pura 'node' object pass ho raha tha, 'node.name' hona chahiye
    const target = path.join(directory, name);

    if (node.type === "folder") { // FIX: 'node,type' comma typo tha, 'node.type' kiya
      await fs.mkdir(target, {
        recursive: true,
      });
      await writeNodes(node.children || [], target);
      continue;
    }

    if (node.type === "file") {
      await fs.mkdir(path.dirname(target), { recursive: true });
      await fs.writeFile(target, node.content || " ", "utf8");
    }
  }
};

// File service tree ko local workspace folder me sync karna
const syncProject = async (projectId, userId) => {
  const tree = await getTree(projectId, userId);
  const root = workspace(projectId);

  await fs.mkdir(root, {
    recursive: true,
  });

  // Agar root me sirf ek folder hai toh uske children seedha root me likho
  if (tree.length == 1 && tree[0]?.type === "folder") {
    await writeNodes(tree[0].children || [], root);
  } else {
    await writeNodes(tree, root);
  }

  return {
    tree,
    root,
  };
};

// Socket.IO connection lifecycle
io.on("connection", (socket) => {
  console.log("Terminal connected ", socket?.id);

  // Naya PTY session initialize karna
  socket.on("terminal:init", async ({ projectId, userId, cols = 80, rows = 30 }) => {
    try {
      console.log("terminal initialized")
      projectId = String(projectId);
      userId = String(userId);

      // FIX: pehle '!projectId || userId' tha, jisse userId hone par bhi error throw hota tha
      if (!projectId || !userId) {
        throw new Error("project id and user id are required ");
      }

      // Agar is socket ka pehle se koi session chal raha hai toh use kill karke hatao
      const existingSession = sessions.get(socket.id);
      if (existingSession) {
        try {
          existingSession.ptyProcess.kill(); // FIX: 'Kill()' case-sensitive typo tha, 'kill()' kiya
        } catch (error) {}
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

      // PTY ka output client ko forward karna
      ptyProcess.onData((data) => {
        send(socket, data);
      });

      // Shell exit hone par message bhejna aur Map se session remove karna
      ptyProcess.onExit(({ exitCode }) => {
        send(socket, `\r\n\x1b[90m[shell exited: ${exitCode}]\x1b[0m\r\n`);
        const session = sessions.get(socket.id);
        if (session?.ptyProcess === ptyProcess) {
          sessions.delete(socket.id); // FIX: 'session.delete' galat tha, Map par 'sessions.delete' hota hai
        }
      });

      // Session Map me save karna
      sessions.set(socket.id, {
        projectId,
        userId,
        cwd: root,
        ptyProcess,
      });

      socket.emit("terminal:ready", { cols, rows });
    } catch (error) {
      console.log("terminal init error", error);
      send(socket, `\r\n\x1b[31m${error.message}\x1b[0m\r\n`);
    }
  });

  // Client se aaya input PTY me likhna
  socket.on("terminal:write", (data) => {
    const session = sessions.get(socket.id);
    if (!session) {
      return;
    }
    session.ptyProcess.write(String(data));
  });

  // Terminal window resize hone par PTY ka size update karna
  socket.on("terminal:resize", ({ cols, rows }) => {
    const session = sessions.get(socket.id);
    if (!session) {
      return;
    }
    cols = Number(cols);
    rows = Number(rows);
    // FIX: pehle '!Number.isFinite(cols) || Number.isFinite(rows)' tha; dono invalid hone par return hona chahiye
    if (!Number.isFinite(cols) || !Number.isFinite(rows)) return;

    cols = normaliseCols(cols);
    rows = normaliseRows(rows);
    session.ptyProcess.resize(cols, rows);
  });

  // Socket disconnect hone par PTY kill aur session cleanup
  socket.on("disconnect", () => {
    console.log("terminal disconnected");
    const session = sessions.get(socket.id);
    if (session) {
      try {
        session.ptyProcess.kill(); // FIX: 'Kill()' -> 'kill()'
      } catch {}
      sessions.delete(socket.id); // FIX: 'session.delete' -> 'sessions.delete'
    }
  });
});

// Health check endpoint
app.get("/health", (req, res) => {
  return res.json({
    success: true,
    service: "terminal",
  });
});

// Database connect karke HTTP + Socket.IO server start karna
connectDb();
server.listen(port, () => {
  console.log(`terminal is listen on port ${port}`);
});