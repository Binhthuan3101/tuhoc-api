import bcrypt from "bcrypt";
import { jwtVerify } from "jose";
import { and, eq, gt, isNull, or } from "drizzle-orm";
import { db } from "../db/index.js";
import { passwordResets, refreshTokens, users } from "../db/schema.js";
import {
  generateTokens,
  cookieOption,
  generateRefreshToken,
  hashToken,
  generateResetToken,
} from "../utils/auth.util.js";
import {
  loginSchema,
  logoutSchema,
  refreshSchema,
  registerSchema,
  updateProfileSchema,
} from "../schemas/auth.schema.js";
import { sendResetPassword, sendWelcomeEmail } from "../email/mailer.js";

const safeUserFields = {
  id: users.id,
  username: users.username,
  email: users.email,
  firstName: users.firstName,
  lastName: users.lastName,
  gender: users.gender,
  image: users.image,
};
const GENERIC_MESSAGE =
  "Nếu email tồn tại trong hệ thống, đặt lại mật khẩu đã được gửi.";

export const register = async (req, res, next) => {
  try {
    const { error, value } = registerSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }
    const { email, username, password, firstName, lastName, gender } = value;

    const image =
      value.image && value.image.length > 0
        ? value.image
        : `https://dummyjson.com{username}/128`;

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
        image,
        password: hashPassword,
      })
      .returning(safeUserFields);

    sendWelcomeEmail(created.username, created.email).catch((err) => {
      console.error("Gửi email chào mừng thất bại:", err);
    });

    return res.status(201).json(created);
  } catch (error) {
    return next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { error, value } = loginSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }
    const { username: loginInput, password, expiresInMins } = value;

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
    const newRefresh = generateRefreshToken();
    await db.insert(refreshTokens).values({
      userId: user.id,
      tokenHash: newRefresh.tokenHash,
      expiresAt: newRefresh.expiresAt,
    });

    res.cookie("refreshToken", newRefresh.rawToken, cookieOption);

    return res.status(200).json({
      ...userPayload,
      accessToken: tokens.accessToken,
      refreshToken: newRefresh.rawToken,
    });
  } catch (error) {
    return next(error);
  }
};

export const refreshToken = async (req, res, next) => {
  try {
    const rawBody = {
      ...(req.body ?? {}),
      refreshToken: req.cookies?.refreshToken || req.body?.refreshToken,
    };
    const { error, value } = refreshSchema.validate(rawBody);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }
    const { refreshToken: tokenInput, expiresInMins } = value;
    const tokenHash = hashToken(tokenInput);

    const [storedToken] = await db
      .select()
      .from(refreshTokens)
      .where(
        and(
          eq(refreshTokens.tokenHash, tokenHash),
          gt(refreshTokens.expiresAt, new Date()),
        ),
      );

    if (!storedToken || storedToken.tokenHash !== tokenHash) {
      return res
        .status(401)
        .json({ message: "Refresh Token đã bị thu hồi hoặc không hợp lệ." });
    }
    const [user] = await db
      .select(safeUserFields)
      .from(users)
      .where(eq(users.id, storedToken.userId));

    if (!user) {
      return res
        .status(401)
        .json({ message: "Refresh Token đã bị thu hồi hoặc không hợp lệ." });
    }

    const newTokens = await generateTokens(user, expiresInMins);
    const rotatedRefresh = generateRefreshToken();

    await db.transaction(async (tx) => {
      await tx
        .delete(refreshTokens)
        .where(eq(refreshTokens.tokenHash, tokenHash));
      await tx.insert(refreshTokens).values({
        userId: user.id,
        tokenHash: rotatedRefresh.tokenHash,
        expiresAt: rotatedRefresh.expiresAt,
      });
    });

    res.cookie("refreshToken", rotatedRefresh.rawToken, cookieOption);

    return res.status(200).json({
      accessToken: newTokens.accessToken,
      refreshToken: rotatedRefresh.rawToken,
    });
  } catch (error) {
    return next(error);
  }
};

export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.validated.body;
    const [user] = await db
      .select({ id: users.id, email: users.email, username: users.username })
      .from(users)
      .where(eq(users.email, email));
    if (!user) {
      return res.status(200).json({ message: GENERIC_MESSAGE });
    }

    const rawToken = generateResetToken();
    await db.transaction(async (tx) => {
      await tx.delete(passwordResets).where(eq(passwordResets.userId, user.id));
      await tx.insert(passwordResets).values({
        userId: user.id,
        tokenHash: rawToken.tokenHash,
        expiresAt: rawToken.expiresAt,
      });
    });

    sendResetPassword(rawToken.rawToken, user.email).catch((err) => {
      console.error("Gửi email đặt lại mật khẩu thất bại:", err);
    });
    return res.status(200).json({ message: GENERIC_MESSAGE });
  } catch (error) {
    return next(error);
  }
};

export const resetPassword = async (req, res, next) => {
  try {
    const { token, password } = req.validated.body;
    const tokenHash = hashToken(token);
    const now = new Date();
    const hashPassword = await bcrypt.hash(password, 10);

    const updatedUserId = await db.transaction(async (tx) => {
      const [resetRecord] = await tx
        .update(passwordResets)
        .set({ usedAt: now })
        .where(
          and(
            eq(passwordResets.tokenHash, tokenHash),
            isNull(passwordResets.usedAt),
            gt(passwordResets.expiresAt, now),
          ),
        )
        .returning({ userId: passwordResets.userId });
      if (!resetRecord) return null;
      await tx
        .update(users)
        .set({ password: hashPassword })
        .where(eq(users.id, resetRecord.userId));
      await tx
        .delete(refreshTokens)
        .where(eq(refreshTokens.userId, resetRecord.userId));
      return resetRecord.userId;
    });

    if (!updatedUserId) {
      return res.status(400).json({
        message: "Token đặt lại mật khẩu không hợp lệ hoặc đã hết hạn",
      });
    }
    res.clearCookie("refreshToken", cookieOption);

    return res.status(200).json({ message: " Đặt lại mật khẩu thành công" });
  } catch (error) {
    return next(error);
  }
};

export const profile = async (req, res, next) => {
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
};

export const updateProfile = async (req, res, next) => {
  try {
    const { error, value } = updateProfileSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }
    const { firstName, lastName, gender, image } = value;

    const updateData = {};
    if (firstName !== undefined) updateData.firstName = firstName;
    if (lastName !== undefined) updateData.lastName = lastName;
    if (gender !== undefined) updateData.gender = gender;
    if (image !== undefined) {
      const trimmedImage = image.trim();
      updateData.image =
        trimmedImage.length > 0
          ? trimmedImage
          : `https://dummyjson.com${req.user.username}/128`;
    }
    const [updateProfile] = await db
      .update(users)
      .set(updateData)
      .where(eq(users.id, req.user.id))
      .returning({
        id: users.id,
        username: users.username,
        email: users.email,
        firstName: users.firstName,
        lastName: users.lastName,
        gender: users.gender,
        image: users.image,
      });

    if (!updateProfile) {
      return res.status(404).json({ message: "Không tìm thấy người dùng." });
    }
    return res.status(200).json(updateProfile);
  } catch (error) {
    return next(error);
  }
};

export const logout = async (req, res, next) => {
  try {
    const { value } = logoutSchema.validate(req.body ?? {});
    const tokenToRevoke = req?.cookies?.refreshToken || value?.refreshToken;
    const tokenHash = hashToken(tokenToRevoke);
    if (tokenToRevoke) {
      await db
        .delete(refreshTokens)
        .where(eq(refreshTokens.tokenHash, tokenHash));
    }
    res.clearCookie("refreshToken", cookieOption);

    return res.status(200).json({ message: "Đăng xuất thành công." });
  } catch (error) {
    return next(error);
  }
};
