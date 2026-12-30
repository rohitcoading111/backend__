import express from "express";
import config from "./config/config.js";
import cors from "cors";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import proxy from "express-http-proxy";
import {protect} from "./middleware/protect.js"
import { getCurrentUser } from "./controllers/user.controller.js";
import { proxyWithHeaders } from "./utils/proxyWithHeader.js";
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

app.use("/api/auth", proxy(config.AUTH_SERVICE));
app.get("/api/me",protect,getCurrentUser);
app.use("/api/project",protect,proxyWithHeaders(config.PROJECT_SERVICE))
app.use("/api/file",protect,proxyWithHeaders(config.FILE_SERVICE))
app.use("/api/ai",protect,proxyWithHeaders(config.AI_SERVICE))
app.use("/api/payement",protect,proxyWithHeaders(config.PAYEMENT_SERVICE))
app.listen(port, () => {
  console.log(`server is listen on port ${port}`);
});
