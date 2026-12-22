import { Router } from "express";
import path from "path";
import fs from "fs/promises";
import { verifyToken } from "../middleware/auth.middleware.js";
import { uploadImage, uploadDir } from "../middleware/upload.middleware.js";

function buildFileUrl(req, filename) {
  return `${req.protocol}://${req.host}/uploads/${filename}`;
}
const route = Router();
route.post("/", verifyToken, uploadImage.single("image"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "Vui lòng chọn file ảnh." });
  }

  return res.status(201).json({
    filename: req.file.filename,
    size: req.file.size,
    mimetype: req.file.mimetype,
    url: buildFileUrl(req, req.file.filename),
  });
});

route.post(
  "/multiple",
  verifyToken,
  uploadImage.array("image", 5),
  (req, res) => {
    if (!req.files || req.files.length === 0) {
      return res
        .status(400)
        .json({ error: "Vui lòng chọn ít nhất 1 file ảnh." });
    }

    const files = req.files.map((file) => ({
      filename: file.filename,
      size: file.size,
      mimetype: file.mimetype,
      url: buildFileUrl(req, file.filename),
    }));
    return res.status(201).json({ files });
  },
);

route.delete("/:filename", verifyToken, async (req, res, next) => {
  try {
    const safeName = path.basename(req.params.filename);
    if (!safeName || safeName !== req.params.filename) {
      return res.status(400).json({ error: "Tên file không hợp lệ." });
    }
    const filePath = path.join(uploadDir, safeName);
    await fs.unlink(filePath);

    return res.status(200).json({ message: "Đã xóa ảnh thành công." });
  } catch (error) {
    if (error.code === "ENOENT") {
      return res.status(404).json({ error: "Không tìm thấy ảnh." });
    }
    return next(error);
  }
});

export default route;
