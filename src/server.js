import "dotenv/config";
import express from "express";
import multer from "multer";
import booksRoute from "./routes/book.route.js";
import authRoute from "./routes/auth.route.js";
import jobRoute from "./routes/jobs.route.js";
import uploadRoute from "./routes/upload.route.js";
import { uploadDir } from "./middleware/upload.middleware.js";
import cookieParser from "cookie-parser";
import cors from "cors";
const app = express();
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);
app.use(express.json());
app.use(cookieParser());
app.use("/uploads", express.static(uploadDir));
app.use("/auth", authRoute);
app.use("/books", booksRoute);
app.use("/jobs", jobRoute);
app.use("/upload", uploadRoute);
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ error: "JSON Gửi lên không hợp lệ." });
  }
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({ error: "Ảnh vượt quá giới hạn 5MB." });
    }
    return res
      .status(400)
      .json({ error: "Dữ liệu file tải lên không hợp lệ." });
  }

  if (err.status(400)) {
    return res.status(400).json({ error: err.message });
  }
  console.error(err);
  return res.status(500).json({ error: "Lỗi hệ thống máy chủ." });
});
app.listen(8080, () => {
  console.log("Server is running on http://localhost:8080");
});
