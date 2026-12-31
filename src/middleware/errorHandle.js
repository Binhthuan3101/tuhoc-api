import multer from "multer";
export const errorHandle = (err, req, res, next) => {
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

  if (err.status === 400) {
    return res.status(400).json({ error: err.message });
  }
  console.error(err);
  return res.status(500).json({ error: "Lỗi hệ thống máy chủ." });
};

export const notFound = (req, res) => {
  return res.status(404).json({ message: "Không tìm thấy tài nguyên" });
};
