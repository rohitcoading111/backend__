import express from "express";
import config from "./config/config.js";
import cors from "cors";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import proxy from "express-http-proxy";
import {protect} from "./middleware/protect.js"
import { getCurrentUser } from "./controllers/user.controller.js";
import { proxyWithHeaders } from "./utils/proxyWithHeader.js";
import http from "http"
import httpProxy from "http-proxy"
const app = express();
const port = config.PORT;

app.use(
  cors({
    origin: config.FRONTEND_URL,
    credentials: true,
  }),
);

app.use(cookieParser());
app.use(morgan("dev"));


const server = http.createServer(app);

app.use("/api/auth", proxy(config.AUTH_SERVICE));
app.get("/api/me",protect,getCurrentUser);
app.use("/api/project",protect,proxyWithHeaders(config.PROJECT_SERVICE))
app.use("/api/file",protect,proxyWithHeaders(config.FILE_SERVICE))
app.use("/api/ai",protect,proxyWithHeaders(config.AI_SERVICE))
app.use("/api/payement",protect,proxyWithHeaders(config.PAYEMENT_SERVICE))
app.use("/api/terminal",protect,proxy(config.TERMINAL_SERVICE))
app.get("/", (req, res) => {
  res.send("Hello from gateway");
});


const socketProxy = httpProxy.createProxyServer({
    target : config.TERMINAL_SERVICE,
    ws : true
});

app.use ("/socket.io",(req,res )=>{
  socketProxy.web(req,res,{
    target : config.TERMINAL_SERVICE
  })
})

server.on("upgrade",(req,socket,head)=>{
  if(req.url.startsWith("/socket.io")){
    socketProxy.ws(req,socket,head,{
      target : config.TERMINAL_SERVICE
    })
  }
})

server.listen(port,"0.0.0.0", () => {
  console.log(`server is listen on port ${port}`);
});
