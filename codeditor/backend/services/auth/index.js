import express from "express";
import config from "./config/config.js";
import connectDb from "./config/db.js"
import router from "./routes/auth.route.js";
import cookieParser from "cookie-parser"; // 👈 Import karein
const app = express();
app.use(express.json());

app.use(cookieParser()); // 👈 Routes se pehle lagayein
const port = config.PORT || 8000;

app.use("/",router)

app.get("/", (req, res) => {
  res.json({ message: "hellow from auth" });
});


connectDb()
app.listen(port, () => {
  console.log(`auth is listen on port ${port}`);
});
