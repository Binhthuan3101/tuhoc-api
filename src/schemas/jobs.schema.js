import { z } from "zod";
import { createInsertSchema, createUpdateSchema } from "drizzle-orm/zod";
import { jobs } from "../db/schema.js";

export const createJobSchema = createInsertSchema(jobs, {
  jobName: (schema) => schema.min(1, "Vui lòng nhập tên công việc"),
  description: z.string().optional().default(""),
  status: z.boolean().optional().default(false),
}).omit({ id: true });

export const updateJobSchema = createUpdateSchema(jobs, {
  jobName: (schema) => schema.min(1, "Vui lòng nhập tên công việc").optional(),
  description: z.string().optional(),
  status: z.boolean().optional(),
}).omit({ id: true });

export const jobIdSchema = z.object({
  id: z.coerce
    .number({ invalid_type_error: "ID phải là số" })
    .int("ID phải là số nguyên")
    .positive("ID không hợp lệ"),
});

export const paramsJobSchema = z.object({
  q: z.string().trim().optional().default(""),
  status: z
    .enum(["all", "completed", "pending"], {
      errorMap: () => {
        message: "Trạng thái chỉ chấp nhận: all, completed, pending";
      },
    })
    .optional()
    .default("all"),
  page: z.coerce
    .number("page phải là số")
    .int("Page phải là số nguyên")
    .min(1, "Trang phải lớn hơn 1 hoặc bằng 1")
    .optional()
    .default(1),
  limit: z.coerce
    .number()
    .int()
    .min(1, "Limit tối thiểu là 1")
    .max(100, "Limit tối đa là 100")
    .optional()
    .default(10),
});
