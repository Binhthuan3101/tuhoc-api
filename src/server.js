import express from "express";
import booksRoute from "./routes/book.route.js";
import authRoute from "./routes/auth.route.js";
import jobRoute from "./routes/jobs.route.js";
import cors from "cors";
const app = express();
app.use(express.json());
app.use(cors());
app.use("/auth", authRoute);
app.use("/books", booksRoute);
app.use("/jobs", jobRoute);
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ error: "JSON Gửi lên không hợp lệ." });
  }
  console.error(err);
  return res.status(500).json({ error: "Lỗi hệ thống máy chủ." });
});
app.listen(8080, () => {
  console.log("Server is running on http://localhost:8080");
});
