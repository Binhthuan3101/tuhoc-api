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
    id: z.coerce.number().int().positive("ID không hợp lệ"),
  });
