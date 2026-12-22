import bcrypt from "bcrypt";
import { jwtVerify } from "jose";
import { eq, or } from "drizzle-orm";
import { db } from "../db/index.js";
import { users } from "../db/schema.js";
import { generateTokens, cookieOption } from "../utils/auth.util.js";
import {
  loginSchema,
  logoutSchema,
  refreshSchema,
  registerSchema,
  updateProfileSchema,
} from "../schemas/auth.schema.js";

const refreshSecretKey = new TextEncoder().encode(
  process.env.JWT_REFRESH_SECRET,
);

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

    await db
      .update(users)
      .set({ refreshToken: tokens.refreshToken })
      .where(eq(users.id, user.id));

    res.cookie("refreshToken", tokens.refreshToken, cookieOption);

    return res.status(200).json({
      ...userPayload,
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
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

    let payload;
    try {
      const verified = await jwtVerify(tokenInput, refreshSecretKey);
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

    if (!user || user.refreshToken !== tokenInput) {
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

    const newTokens = await generateTokens(userPayload, expiresInMins);

    await db
      .update(users)
      .set({ refreshToken: newTokens.refreshToken })
      .where(eq(users.id, user.id));

    res.cookie("refreshToken", newTokens.refreshToken, cookieOption);

    return res.status(200).json({
      accessToken: newTokens.accessToken,
      refreshToken: newTokens.refreshToken,
    });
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

    if (tokenToRevoke) {
      await db
        .update(users)
        .set({ refreshToken: null })
        .where(eq(users.refreshToken, tokenToRevoke));
    }
    res.clearCookie("refreshToken", cookieOption);

    return res.status(200).json({ message: "Đăng xuất thành công." });
  } catch (error) {
    return next(error);
  }
};
