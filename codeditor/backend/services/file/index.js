import express from "express";
import config from "./config/config.js";
import connectDb from "./config/db.js"
import router from "./routes/file.route.js"
const app = express();
app.use(express.json());

const port = config.PORT || 8003;

app.use("/" ,router)
connectDb()
app.listen(port, () => {
  console.log(`file is listen on port ${port}`);
});
