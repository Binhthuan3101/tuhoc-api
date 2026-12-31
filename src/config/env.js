import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().startsWith("postgres"),
  PORT: z.coerce.number().int().default(8080),
  JWT_SECRET: z.string().min(32, "JWT_SECRET cần có 32 ký tự"),
  JWT_REFRESH_SECRET: z.string().min(32, "JWT_REFRESH_SECRET cần có 32 ký tự"),
  NODE_ENV: z.enum(["production", "development", "test"]).default("production"),
  CLOUDINARY_CLOUD_NAME: z.string(),
  CLOUDINARY_API_KEY: z.string().min(1),
  CLOUDINARY_API_SECRET: z.string(),
  SMTP_HOST: z
    .string()
    .trim()
    .min(1, "Yêu cầu nhập SMTP_HOST")
    .transform((host) => host.replace(/^https?:\/\//i, "").replace(/\/+$/, ""))
    .default("smtp.gmail.com"),
  SMTP_PORT: z.coerce.number().int().default(587),
  SMTP_SECURE: z
    .enum(["true", "false"])
    .optional()
    .transform((val) => (val === undefined ? undefined : val === "true")),
  SMTP_USER: z.string().min(1, "Yêu cầu nhập SMTP_USER"),
  SMTP_PASS: z.string().min(8, "Mật khẩu tối thiểu 8 ký tự"),
  SMTP_FROM: z.string().min(1, "Yêu cầu nhập SMTP_FROM"),
  APP_URL: z.url("Đường dẫn không hợp lệ"),
  CLIENT_URL: z.url("Đường dẫn không hợp lệ"),
  LOG_LEVEL: z
    .enum(["fatal", "warn", "silent", "info", "debug", "error", "trace"])
    .default("info"),
});

const result = envSchema.safeParse(process.env);
if (!result.success) {
  console.error(
    "Cấu hình .env không hợp lệ:\n" + z.prettifyError(result.error),
  );
  process.exit(1);
}

export const env = result.data;
