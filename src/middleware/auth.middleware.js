import { jwtVerify } from "jose";
import "dotenv/config";
import { env } from "../config/env.js";

if (!env.JWT_SECRET) {
  throw new Error("Thiếu biến môi trường JWT_SECRET trong file .env");
}
const secretKey = new TextEncoder().encode(env.JWT_SECRET);

export async function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res
      .status(401)
      .json({ error: "Cần đăng nhập để thực hiện thao tác này" });
  }

  const token = authHeader.split(" ")[1];
  try {
    const { payload } = await jwtVerify(token, secretKey);
    console.log(payload);

    req.user = payload;
    return next();
  } catch (error) {
    console.error("Lỗi verifyToken:", error.code, error.message);
    return res
      .status(401)
      .json({ error: "Token không hợp lệ hoặc đã hết hạn" });
  }
}
