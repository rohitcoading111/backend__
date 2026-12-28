import express from "express";
import config from "./config/config.js";
import connectDb from "./config/db.js"
import {Server} from "socket.io";
import os from "os"
import http from "http"
import path from "path";
import fs from "fs/promises"
import pty from "node-pty";
import { cwd } from "process";
const app = express();
app.use(express.json());
const port = config.PORT || 8005;
const server = http.createServer(app)

const fileServiceUrl = config.FILE_SERVICE_URL;


const WORKSPACE_ROOT = path.join(os.tmpdir(),"vertex-ai") //c://temp/vertex-ai/1234


const SHELL = process.platform === "win32"?"powershell.exe":"bash"



const io = new Server(server,{
   cors:{
    origin:true,
    credentials:true
   }
})


const sessions = new Map()

const send = (socket,data) => {
  if(!socket.connected) {
    return
  }
  socket.emit("terminal:data",String(data || " "))
}

const safeName = (name) => {
  if(!name || name ==="." || name === ".." || name.includes("/")|| name.includes("\\")){
    throw new Error("invalid file folder name")
  }
}

const workspace = (projectId) => {
  return path.join(WORKSPACE_ROOT,String(projectId))
}

const normaliseCols = (cols) => {
  const value = Number(cols);
  if(!Number.isFinite(value)){
    return 80
  }
  return Math.max(20,Math.min(Math.floor(value),500))
}

const normaliseRows = (rows) => {
  const value = Number(rows);
  if(!Number.isFinite(value)){
    return 30
  }
  return Math.max(5,Math.min(Math.floor(value),200))
}


const getTree = async (projectId,userId) => {
  const url  = `${fileServiceUrl}/tree/${projectId}`;
  const res = await fetch(url,{
    headers:{
      "x-user-id":String(userId),
    }
  })
  const text = await res.text()
  let data = {}
  try {
    data = text?JSON.parse(text):{}
  } catch (error) {
    data = {message:text}
  }

  if(!res.ok){
    throw new Error(
      data?.message || `file service returned ${res.status}`
    );
  }

  return Array.isArray(data.tree)?data.tree:[]
}

const writeNodes = async (nodes,directory) =>{
  if(!Array.isArray(nodes)) return;

  for (const node of nodes) {
    const name = safeName(node)
    const target = path.join(directory,name)
    if(node,type === "folder"){
      await fs.mkdir(target,{
        recursive:true
      })
     await writeNodes(node.children || [],target)
     continue;
    }
    if(node.type === "file"){
      await fs.mkdir(path.dirname(target),{recursive:true})
      await fs.writeFile(target,node.content || " ","utf8")
    }
  }
}

const syncProject = async(projectId,userId) => {
   const tree  = await getTree(projectId, userId );
   const root = workspace(projectId)
   await fs.mkdir(root,{
    recursive:true
   })
   if (tree.length == 1 && tree[0]?.type === "folder" ){
    await writeNodes(tree[0].children || [],root)
   }
   else {
    await writeNodes(tree,root)
   }

   return {
    tree,
    root
   }

}

io.on("connection",(socket)=>{
  console.log("Terminal connected ",socket?.id)

  socket.on("terminal:init", async({projectId,userId,cols=80,rows=30}) => {
    try {
       projectId = String(projectId)
       userId = String(userId)

       if(!projectId || userId ){
        throw new Error("project id and user id are required ")
       }

       const existingSession  = sessions.get(socket.id);
       if(existingSession){
          try {
            existingSession.ptyProcess.Kill()
          } catch (error) {}
          sessions.delete(socket.id)
       }
       cols = normaliseCols(cols)
       rows = normaliseRows(rows)

       const{root} = await syncProject(projectId,userId) 
       const ptyProcess = pty.spawn(
        SHELL,
        [],
        {
          name:"xterm-256color",
          cols,
          rows,
          cwd:root,
          env:{
            ...process.env,
            FORCE_COLOR: "1",
          }
        }
       )

       ptyProcess.onData((data)=>{
        send(socket,data)
       })

       ptyProcess.onExit(({exitCode})=>{
        send(socket,`\r\n\x1b[90m[shell exited: ${exitCode}]\x1b[0m\r\n`)
        const session = sessions.get(socket.id)
        if(session?.ptyProcess === ptyProcess){
          session.delete(socket.id)
        }
       })

       sessions.set(socket.id,{
        projectId,
        userId,
        cwd:root,
        ptyProcess,
       })


       socket.emit("terminal:ready",{cols,rows})

    } catch (error) {
      console.log("terminal init error",error)
      send(socket,`\r\n\x1b[31m${error.message}\x1b[0m\r\n`)
    }
  })

  socket.on("terminal:write", (data) => {
    const session = sessions.get(socket.id);
    if(!session){
      return
    }
    session.ptyProcess.write(String(data))
  })


  socket.on ("terminal:resize",({cols,rows}) => {
    const session = sessions.get(socket.id);
    if(!session){
      return
    }
    cols = Number(cols)
    rows = Number(rows)
    if(!Number.isFinite(cols) || Number.isFinite(rows)) return;
    cols = normaliseCols(cols)
    rows = normaliseRows(rows)
    session.ptyProcess.resize(cols,rows)
  })

  socket.on("disconnect",()=>{
    console.log("terminal disconnected")
    const session = sessions.get(socket.id);
    if(session){
    try {
      session.ptyProcess.Kill()
    } catch {}
    session.delete(socket.id)
    }
  })
})


connectDb()
server.listen(port, () => {
  console.log(`terminal is listen on port ${port}`);
});
