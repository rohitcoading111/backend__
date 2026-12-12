import express from "express";
import config from "./config/config.js"
import cors from "cors"
import cookieParser from "cookie-parser";
import morgan from "morgan";
const app = express();
app.use(express());
const port = config.PORT;



app.use(cors({
    origin:config.FRONTEND_URL,
    credentials:true,
}))

app.use(cookieParser());
app.use(morgan("dev"));


app.listen(port, ()=>{
    console.log(`server is listen on port ${port}`);
})

