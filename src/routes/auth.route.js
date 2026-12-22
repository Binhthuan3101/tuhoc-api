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
} from "../controllers/auth.controller.js";

const route = Router();

// 1. ĐĂNG KÝ
route.post("/register", register);

// 2. ĐĂNG NHẬP
route.post("/login", login);

// 3. LÀM MỚI TOKEN
route.post("/refresh", refreshToken);

// 4. LẤY THÔNG TIN USER HIỆN TẠI
route.get("/me", verifyToken, profile);

route.put("/profile", verifyToken, updateProfile);

route.patch("/profile", verifyToken, updateProfile);

// 5. ĐĂNG XUẤT
route.post("/logout", logout);

export default route;
