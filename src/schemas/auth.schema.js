import Joi from "joi";
import z from "zod";
export const registerSchema = Joi.object({
  email: Joi.string().trim().email().required().messages({
    "string.email": "Email không đúng định dạng.",
    "any.required": "Vui lòng nhập email.",
    "string.empty": "Vui lòng nhập email.",
  }),
  username: Joi.string().trim().min(3).max(50).required().messages({
    "string.min": "Username phải từ 3 ký tự trở lên",
    "any.required": "Vui lòng nhập username",
    "string.empty": "Vui lòng nhập username",
  }),
  password: Joi.string().trim().min(6).required().messages({
    "string.min": "Password phải  từ 6 ký tự trở lên.",
    "any.required": "Vui lòng nhập password",
    "string.empty": "Vui lòng nhập password",
  }),
  firstName: Joi.string().trim().allow("").optional(),
  lastName: Joi.string().trim().allow("").optional(),
  gender: Joi.string()
    .valid("Male", "Female", "Other", "male", "female", "other")
    .default("Other"),
  image: Joi.string().trim().allow("").optional(),
}).options({ stripUnknown: true });

export const loginSchema = Joi.object({
  username: Joi.string().trim().required().messages({
    "any.required": "Vui lòng nhập username hoặc email",
    "string.empty": "Vui lòng nhập username hoặc email",
  }),
  password: Joi.string().trim().required().messages({
    "any.required": "Vui lòng nhập password",
    "string.empty": "Vui lòng nhập password",
  }),
  expiresInMins: Joi.number().integer().min(1).max(1440).optional(),
}).options({ stripUnknown: true });

export const refreshSchema = Joi.object({
  refreshToken: Joi.string().trim().required().messages({
    "any.required": "Vui lòng cung cấp refreshToken.",
    "string.empty": "Vui lòng cung cấp refreshToken.",
  }),
  expiresInMins: Joi.number().integer().min(1).max(1440).default(30),
}).options({ stripUnknown: true });

export const logoutSchema = Joi.object({
  refreshToken: Joi.string().trim().allow("", null).optional(),
}).options({ stripUnknown: true });

export const updateProfileSchema = Joi.object({
  firstName: Joi.string().trim().min(1).max(50).optional().messages({
    "string.empty": "Họ (firstName) không được để trống.",
    "string.max": "Họ tối đa 50 ký tự.",
  }),
  lastName: Joi.string().trim().min(1).max(50).optional().messages({
    "string.empty": "Tên (lastName) không được để trống.",
    "string.max": "Tên tối đa 50 ký tự.",
  }),
  gender: Joi.string()
    .valid("Male", "Female", "Other", "male", "female", "other")
    .optional()
    .messages({
      "any.only": "Giới tính không hợp lệ.",
    }),
  image: Joi.string().trim().uri().allow("").optional().messages({
    "string.uri": "Đường dẫn ảnh đại diện không đúng định dạng URL.",
  }),
}).options({ stripUnknown: true });

export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .min(1, "Email không được bỏ trống")
    .email("Email không đúng định dạng"),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, "Token không được để trống"),
  password: z.string().min(8, "Password phải có tối thiểu 8 ký tự"),
});
