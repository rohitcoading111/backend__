import express from "express";
import config from "./config/config.js";
const app = express();
app.use(express.json());

const port = config.PORT || 8000;

app.get("/", (req, res) => {
  res.json({ message: "hellow from auth" });
});

app.listen(port, () => {
  console.log(`auth is listen on port ${port}`);
});
