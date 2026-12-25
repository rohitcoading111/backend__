import express from "express";
import config from "./config/config.js";
import connectDb from "./config/db.js"
import router from "./routes/ai.routes.js"
const app = express();
app.use(express.json());

const port = config.PORT || 8004;

app.use("/",router)

connectDb()
app.listen(port, () => {
  console.log(`ai is listen on port ${port}`);
});
