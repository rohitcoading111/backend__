import express from "express";
import config from "./config/config.js"
const app = express();
app.use(express());


const port = config.PORT;

app.listen(port, ()=>{
    console.log(`server is listen on port ${port}`);
})

