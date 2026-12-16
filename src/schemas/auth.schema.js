import Joi from "joi";
export const registerSchema = Joi.object({
  email: Joi.string().trim().email().required().messages({
    "string.email": "Email không đúng định dạng.",
    "any.required": "Vui lòng nhập email.",
    "string.empty": "Vui lòng nhập email.",
  }),
  username: Joi.string().trim().min(3).max(50).required().messages({
    "String.min": "Username phải từ 3 ký tự trở lên",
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
});

export const refreshSchema = Joi.object({
  refreshToken: Joi.string().trim().required().messages({
    "any.required": "Vui lòng cung cấp refreshToken.",
    "string.empty": "Vui lòng cung cấp refreshToken.",
  }),
  expiresInMins: Joi.number().integer().min(1).max(1440).default(30),
}).options({ stripUnknown: true });

export const logoutSchema = Joi.object({
  refreshToken: Joi.string().trim().allow("", null).optional(),
  refresh_token: Joi.string().trim().allow("", null).optional(),
}).options({ stripUnknown: true });
