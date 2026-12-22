import multer from "multer";
import path from "path";

const allowedMimeTypes = ["image/jpeg", "image/png", "image/webp"];
const allowedExts = [".jpeg", ".jpg", ".png", ".webp"];

export const uploadImage = multer({
  storage: multer.memoryStorage(),
  limits: 5 * 1024 * 1024,
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const isValidMime = allowedMimeTypes.includes(file.mimetype);
    const isValidExt = allowedExts.includes(ext);
    if (isValidExt && isValidMime) {
      cb(null, true);
    } else {
      const err = new Error("Chỉ chấp nhận ảnh JPG, PNG hoặc WebP.");
    }
  },
});
