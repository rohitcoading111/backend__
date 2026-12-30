import express from "express";
import config from "./config/config.js";
import connectDb from "./config/db.js"
const app = express();
app.use(express.json());

const port = config.PORT || 8003;

connectDb()
app.listen(port, () => {
  console.log(`payenment is listen on port ${port}`);
});
