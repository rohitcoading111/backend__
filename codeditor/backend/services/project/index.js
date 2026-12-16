import express from "express";
import config from "./config/config.js";
import connectDb from "./config/db.js"
const app = express();
app.use(express.json());

const port = config.PORT || 8002;


app.get("/", (req, res) => {
  res.json({ message: "hellow from project" });
});

connectDb()
app.listen(port, () => {
  console.log(`project is listen on port ${port}`);
});
