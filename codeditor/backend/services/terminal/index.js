import express from "express";
import config from "./config/config.js";
import connectDb from "./config/db.js"
import {Server} from "socket.io";
import os from "os"
import http from "http"
import path from "path";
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


const session = new Map()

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

connectDb()
server.listen(port, () => {
  console.log(`terminal is listen on port ${port}`);
});
