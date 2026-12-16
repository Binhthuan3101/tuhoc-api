import { jwtVerify } from "jose";
import "dotenv/config";

const secretKey = new TextEncoder().encode(process.env.JWT_SECRET);
console.log(secretKey);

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
    req.user = payload;
    return next();
  } catch (error) {
    return res
      .status(401)
      .json({ error: "Token không hợp lệ hoặc đã hết hạn" });
  }
}
