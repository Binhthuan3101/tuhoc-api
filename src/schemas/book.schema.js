import Joi from "joi";

// Validate ID trên req.params
export const bookIdSchema = Joi.object({
  id: Joi.number().integer().min(1).required().messages({
    "number.base": "ID sách phải là số.",
    "number.integer": "ID sách phải là số nguyên.",
    "number.min": "ID sách không hợp lệ.",
    "any.required": "Thiếu ID sách.",
  }),
});

// Validate query phân trang và tìm kiếm trên req.query
export const getBooksQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1).messages({
    "number.base": "page phải là số nguyên dương (>= 1).",
    "number.min": "page phải là số nguyên dương (>= 1).",
  }),
  limit: Joi.number().integer().min(1).max(100).default(5).messages({
    "number.base": "limit phải là số nguyên từ 1 đến 100.",
    "number.min": "limit phải là số nguyên từ 1 đến 100.",
    "number.max": "limit không được vượt quá 100.",
  }),
  q: Joi.string().trim().allow("").default(""),
});

// Validate body khi thêm sách mới (POST)
export const createBookSchema = Joi.object({
  title: Joi.string().trim().min(1).required().messages({
    "string.base": "title phải là chuỗi.",
    "string.empty": "title không được để trống.",
    "any.required": "title là bắt buộc.",
  }),
  author: Joi.string().trim().min(1).required().messages({
    "string.base": "author phải là chuỗi.",
    "string.empty": "author không được để trống.",
    "any.required": "author là bắt buộc.",
  }),
  price: Joi.number().integer().min(0).strict().required().messages({
    "number.base": "price phải là số nguyên >= 0.",
    "number.integer": "price phải là số nguyên.",
    "number.min": "price phải lớn hơn hoặc bằng 0.",
    "any.required": "price là bắt buộc.",
  }),
});

// Validate body khi cập nhật sách (PATCH/PUT)
export const updateBookSchema = Joi.object({
  title: Joi.string().trim().min(1).messages({
    "string.base": "title phải là chuỗi.",
    "string.empty": "title phải là chuỗi có nội dung.",
  }),
  author: Joi.string().trim().min(1).messages({
    "string.base": "author phải là chuỗi.",
    "string.empty": "author phải là chuỗi có nội dung.",
  }),
  price: Joi.number().integer().min(0).strict().messages({
    "number.base": "price phải là số nguyên không âm.",
    "number.integer": "price phải là số nguyên.",
    "number.min": "price phải là số nguyên không âm.",
  }),
})
  .min(1) // Bắt buộc phải có ít nhất 1 trường hợp lệ
  .messages({
    "object.base": "Body không hợp lệ.",
    "object.min":
      "Cần cung cấp ít nhất một trường hợp lệ trong: title, author, price.",
  });
