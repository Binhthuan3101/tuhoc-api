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

function uploadBufferToCloudinary(buffer, folder) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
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

      const uploaded = await uploadBufferToCloudinary(
        req.file.buffer,
        "image-profile",
      );
      console.log(uploaded);

      return res.status(201).json({
        publicId: uploaded.public_id,
        url: uploaded.secure_url,
      });
    } catch (error) {
      return next(error);
    }
  },
);

route.post(
  "/multiple",
  verifyToken,
  uploadImage.array("images", 5),
  async (req, res, next) => {
    try {
      if (!req.files || req.files.length === 0) {
        return res
          .status(400)
          .json({ error: "Vui lòng chọn ít nhất 1 file ảnh." });
      }
      const results = await Promise.all(
        req.files.map((file) =>
          uploadBufferToCloudinary(file.buffer, "library-api"),
        ),
      );

      const files = results.map((uploaded) => ({
        publicId: uploaded.public_id,
        url: uploaded.secure_url,
      }));

      return res.status(201).json({ files });
    } catch (error) {
      return next(error);
    }
  },
);

route.delete("/", verifyToken, async (req, res, next) => {
  try {
    const { publicId } = req.body ?? {};

    if (typeof publicId !== "string" || publicId.trim().length === 0) {
      return res
        .status(404)
        .json({ error: "Vui lòng cung cấp pubicId hợp lệ." });
    }

    const cleanId = publicId.trim();

    if (!cleanId.startsWith("image-profile/")) {
      return res.status(400).json({
        error: "publicId không thuộc thư mực image-profile",
      });
    }

    const result = await cloudinary.uploader.destroy(publicId, {
      invalidate: true,
      resource_type: "image",
    });

    if (result.result === "not found") {
      return res
        .status(404)
        .json({ error: "Không tìm thấy ảnh trên cloudinary." });
    }

    if (result.result !== "ok") {
      return res
        .status(400)
        .json({ error: "Không thể xóa ảnh trên cloudinary" });
    }
    return res.status(200).json({
      message: "Đã xóa ảnh trên cloudinary thành công.",
      publicId: cleanId,
    });
  } catch (error) {
    return next(error);
  }
});

export default route;
