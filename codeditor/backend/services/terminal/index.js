import express from "express";
import config from "./config/config.js";
import connectDb from "./config/db.js"
import {Server} from "socket.io"
import http from "http"
const app = express();
app.use(express.json());
const port = config.PORT || 8005;
const server = http.createServer(app)

const io = new Server(server,{
   cors:{
    origin:true,
    credentials:true
   }
})

connectDb()
server.listen(port, () => {
  console.log(`terminal is listen on port ${port}`);
});
