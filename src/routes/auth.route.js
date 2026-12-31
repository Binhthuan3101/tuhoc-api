import { Router } from "express";
import "dotenv/config";
import { verifyToken } from "../middleware/auth.middleware.js";
import {
  login,
  logout,
  profile,
  refreshToken,
  register,
  updateProfile,
  resetPassword,
  forgotPassword,
} from "../controllers/auth.controller.js";
import { authLimit } from "../middleware/rateLimit.js";
import { validate } from "../middleware/validate.js";
import {
  forgotPasswordSchema,
  resetPasswordSchema,
} from "../schemas/auth.schema.js";

const authRoute = Router();

// 1. ĐĂNG KÝ
authRoute.post("/auth/register", authLimit, register);

// 2. ĐĂNG NHẬP
authRoute.post("/auth/login", authLimit, login);

// 3. LÀM MỚI TOKEN
authRoute.post("/auth/refresh", refreshToken);

// 4. LẤY THÔNG TIN USER HIỆN TẠI
authRoute.get("/auth/me", verifyToken, profile);

authRoute.put("/auth/profile", verifyToken, updateProfile);

authRoute.patch("/auth/profile", verifyToken, updateProfile);

// 5. QUÊN LẤY LẠI MẬT KHẨU

authRoute.post(
  "/auth/forgot-password",
  authLimit,
  validate(forgotPasswordSchema, "body"),
  forgotPassword,
);
authRoute.post(
  "/auth/reset-password",
  authLimit,
  validate(resetPasswordSchema, "body"),
  resetPassword,
);

// 6. ĐĂNG XUẤT
authRoute.post("/auth/logout", logout);

export default authRoute;
