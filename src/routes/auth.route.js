import { Router } from "express";
import "dotenv/config";
import bcrypt from "bcrypt";
import { jwtVerify, SignJWT } from "jose";
import { eq, or } from "drizzle-orm";
import { db } from "../db/index.js";
import { users } from "../db/schema.js";
import { verifyToken } from "../middleware/auth.middleware.js";

const route = Router();

const accessSecretKey = new TextEncoder().encode(process.env.JWT_SECRET);
const refreshSecretKey = new TextEncoder().encode(
  process.env.JWT_REFRESH_SECRET,
);

async function generateTokens(payload, expiresInMins = 30) {
  const mins = Number(expiresInMins);
  const validMins =
    Number.isInteger(mins) && mins >= 1 && mins <= 1440 ? mins : 30;

  const accessToken = await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${validMins}m`) // Sửa: thêm chữ "m" (phút)
    .sign(accessSecretKey);

  const refreshToken = await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(refreshSecretKey);

  return { accessToken, refreshToken };
}

// 1. ĐĂNG KÝ
route.post("/register", async (req, res, next) => {
  try {
    const body = req.body ?? {};
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const username =
      typeof body.username === "string" && body.username.trim().length > 0
        ? body.username.trim()
        : "";
    const password = body.password;
    const firstName = body.firstName ?? body.first_name ?? "";
    const lastName = body.lastName ?? body.last_name ?? "";
    const gender = [
      "Male",
      "Female",
      "Other",
      "male",
      "female",
      "other",
    ].includes(body.gender)
      ? body.gender
      : "Other";

    if (
      !email ||
      username.length < 3 ||
      typeof password !== "string" ||
      password.length < 6
    ) {
      return res.status(400).json({
        message: "Email hợp lệ, username >= 3 ký tự và password >= 6 ký tự.",
      });
    }

    // Sửa: bỏ dấu ngoặc thừa trước .where()
    const [existingUser] = await db
      .select()
      .from(users)
      .where(or(eq(users.username, username), eq(users.email, email)));

    if (existingUser) {
      return res
        .status(409)
        .json({ message: "Email hoặc tên đăng nhập đã tồn tại." });
    }

    const hashPassword = await bcrypt.hash(password, 10);

    // Sửa: chỉ returning các trường an toàn, không trả về password
    const [created] = await db
      .insert(users)
      .values({
        email,
        username,
        firstName: String(firstName).trim(),
        lastName: String(lastName).trim(),
        gender,
        password: hashPassword,
      })
      .returning({
        id: users.id,
        username: users.username,
        email: users.email,
        firstName: users.firstName,
        lastName: users.lastName,
        gender: users.gender,
        image: users.image,
      });

    return res.status(201).json(created);
  } catch (error) {
    return next(error);
  }
});

// 2. ĐĂNG NHẬP
route.post("/login", async (req, res, next) => {
  try {
    const body = req.body ?? {};
    const loginInput =
      typeof body.username === "string" ? body.username.trim() : "";
    const password = body.password;
    const expiresInMins = body.expiresInMins ?? body.expires_in_mins;

    if (!loginInput || typeof password !== "string") {
      return res
        .status(400)
        .json({ message: "Vui lòng nhập username và password." });
    }

    // Sửa: dùng loginInput thay vì biến username chưa khai báo
    const [user] = await db
      .select()
      .from(users)
      .where(or(eq(users.username, loginInput), eq(users.email, loginInput)));

    if (!user) {
      return res
        .status(401)
        .json({ message: "Sai tên đăng nhập hoặc mật khẩu." });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res
        .status(401)
        .json({ message: "Sai tên đăng nhập hoặc mật khẩu." });
    }

    const userPayload = {
      id: user.id,
      username: user.username,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      gender: user.gender,
      image: user.image,
    };

    const tokens = await generateTokens(userPayload, expiresInMins);

    // Sửa: thêm .where(eq(users.id, user.id)) để không ghi đè user khác
    await db
      .update(users)
      .set({ refreshToken: tokens.refreshToken })
      .where(eq(users.id, user.id));

    // Sửa: trả về đúng LoginResponseType khớp với Frontend
    return res.status(200).json({
      ...userPayload,
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    });
  } catch (error) {
    return next(error);
  }
});

// 3. LÀM MỚI TOKEN
route.post("/refresh", async (req, res, next) => {
  try {
    const body = req.body ?? {};
    const refreshToken = body.refreshToken ?? body.refresh_token;
    const expiresInMins = body.expiresInMins ?? body.expires_in_mins;

    if (typeof refreshToken !== "string" || !refreshToken) {
      return res
        .status(401)
        .json({ message: "Vui lòng cung cấp refreshToken." });
    }

    let payload;
    try {
      const verified = await jwtVerify(refreshToken, refreshSecretKey);
      payload = verified.payload;
    } catch {
      return res
        .status(401)
        .json({ message: "Refresh Token không hợp lệ hoặc đã hết hạn." });
    }

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, payload.id));

    if (!user || user.refreshToken !== refreshToken) {
      return res
        .status(401)
        .json({ message: "Refresh Token đã bị thu hồi hoặc không hợp lệ." });
    }

    const userPayload = {
      id: user.id,
      username: user.username,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      gender: user.gender,
      image: user.image,
    };

    // Sửa: dùng user.username thay vì biến username chưa khai báo
    const newTokens = await generateTokens(userPayload, expiresInMins);

    await db
      .update(users)
      .set({ refreshToken: newTokens.refreshToken })
      .where(eq(users.id, user.id));

    // Sửa: bổ sung return res.status(200).json(...) bị thiếu
    return res.status(200).json({
      accessToken: newTokens.accessToken,
      refreshToken: newTokens.refreshToken,
    });
  } catch (error) {
    return next(error);
  }
});

// 4. LẤY THÔNG TIN USER HIỆN TẠI
route.get("/me", verifyToken, async (req, res, next) => {
  try {
    const [user] = await db
      .select({
        id: users.id,
        username: users.username,
        email: users.email,
        firstName: users.firstName,
        lastName: users.lastName,
        gender: users.gender,
        image: users.image,
      })
      .from(users)
      .where(eq(users.id, req.user.id));

    if (!user) {
      return res.status(404).json({ message: "Không tìm thấy người dùng." });
    }

    return res.status(200).json(user);
  } catch (error) {
    return next(error);
  }
});

// 5. ĐĂNG XUẤT
route.post("/logout", async (req, res, next) => {
  try {
    const body = req.body ?? {};
    const refreshToken = body.refreshToken ?? body.refresh_token;

    if (typeof refreshToken === "string" && refreshToken) {
      await db
        .update(users)
        .set({ refreshToken: null })
        .where(eq(users.refreshToken, refreshToken));
    }

    return res.status(200).json({ message: "Đăng xuất thành công." });
  } catch (error) {
    return next(error); 
  }
});

export default route;
