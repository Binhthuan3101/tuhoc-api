import { Router } from "express";
import "dotenv/config";
import { v2 as cloudinary } from "cloudinary";
import { verifyToken } from "../middleware/auth.middleware.js";
import { uploadImage } from "../middleware/upload.middleware.js";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

function uploadBufferToCloudinary(buffer) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "library-api",
        resource_type: "image",
      },
      (error, result) => {
        if (error) return reject(error);
        return resolve(result);
      },
    );
    stream.end(buffer);
  });
}
// function buildFileUrl(req, filename) {
//   return `${req.protocol}://${req.host}/uploads/${filename}`;
// }
const route = Router();
route.post(
  "/",
  verifyToken,
  uploadImage.single("image"),
  async (req, res, next) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "Vui lòng chọn file ảnh." });
      }

      const uploaded = await uploadBufferToCloudinary(req.file.buffer);

      return res.status(201).json({
        publicId: uploaded.public_id,
        url: uploaded.secure_url,
      });
    } catch (error) {
      return next(error);
    }
  },
);

export default route;
