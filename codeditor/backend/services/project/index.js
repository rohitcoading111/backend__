import express from "express";
import config from "./config/config.js";
import connectDb from "./config/db.js"
import router from "./routes/project.route.js"
const app = express();
app.use(express.json());

const port = config.PORT || 8002;


// app.get("/", (req, res) => {
//   res.json({ message: "hellow from project" });
// });
app.use("/", router)
connectDb()
app.listen(port, () => {
  console.log(`project is listen on port ${port}`);
});
