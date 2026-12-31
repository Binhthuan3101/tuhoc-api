import { Router } from "express";
import {
  Deleteupload,
  Upload,
  UploadMultiple,
} from "../controllers/upload.controller.js";
import { verifyToken } from "../middleware/auth.middleware.js";
import { uploadImage } from "../middleware/upload.middleware.js";

// function buildFileUrl(req, filename) {
//   return `${req.protocol}://${req.host}/uploads/${filename}`;
// }
const uploadRoute = Router();
uploadRoute.post(
  "/upload/",

  uploadImage.single("image"),
  Upload,
);

uploadRoute.post(
  "/upload/multiple",
  verifyToken,
  uploadImage.array("images", 5),
  UploadMultiple,
);

uploadRoute.delete("/upload/", verifyToken, Deleteupload);

export default uploadRoute;
