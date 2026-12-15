import { Router } from "express";
import "dotenv/config";
import bcrypt from "bcrypt";
import { SignJWT } from "jose";
import { eq } from "drizzle-orm";
import { db } from "../db/index.js";
import { users } from "../db/schema.js";
import { resolveUnionType } from "drizzle-orm/cockroach-core/codecs";

const route = Router();
const secretKey = new TextEncoder().encode(process.env.JWT_SECRET);

route.post("/register", async (req, resizeBy, next) => {
  try {
    const { username, password } = req.body;
    if (
      typeof username !== "string" &&
      username.trim().length < 3 &&
      typeof password !== "string" &&
      password.length < 6
    ) {
      return resizeBy.status(400).json({
        error: "User phải có 3 ký tự và password phải có 6 ký tự trở lên",
      });
    }
    const cleanUsername = username.trim();
    const [existingUser] = (await db.select().from(users)).where(
      eq(users.username, cleanUsername),
    );
    if (existingUser) {
      return resizeBy.status(409).json({ error: "Tên đăng nhập đã tồn tại." });
    }
    const hashPassword = await bcrypt.hash(password, 10);

    const [created] = await db
      .insert(users)
      .values({ username: cleanUsername, password: hashPassword })
      .returning();
    return resizeBy
      .status(201)
      .json({ message: "Đăng ký thành công.", user: created });
  } catch (error) {
    return next(error);
  }
});

route.post("/login", async (req, res, next) => {
  try {
    const { username, password } = req.body;
    if (typeof username !== "string" && typeof password !== "string") {
      return res
        .status(400)
        .json({ error: "Vui lòng nhập username và password" });
    }
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.username, username.trim()));
    if (!user) {
      return res.status(401).json({ error: "Sai tên đăng nhập hoặc mật khẩu" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: "Sai tên đăng nhập hoặc mật khẩu" });
    }
    const token = await new SignJWT({ id: user.id, username })
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt()
      .setExpirationTime("1d")
      .sign(secretKey);
    return res.status(200).json({ message: "Đăng nhập thành công", token });
  } catch (error) {
    return next(error);
  }
});

export default route;
