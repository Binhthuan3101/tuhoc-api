import nodemailer from "nodemailer";
import { env } from "../config/env.js";

const port = Number(env.SMTP_PORT);
const isSecure = env.SMTP_SECURE ?? port === 465;

const transport = nodemailer.createTransport({
  host: env.SMTP_HOST,
  port,
  secure: isSecure,
  requireTLS: !isSecure,
  auth: {
    user: env.SMTP_USER,
    pass: env.SMTP_PASS,
  },
});

export const sendWelcomeEmail = async (username, to) => {
  return await transport.sendMail({
    from: env.SMTP_FROM,
    to,
    subject: `Chào mừng ${username} đến với `,
    text: "Tài khoản của bạn đã được tạo thành công",
  });
};

export const sendResetPassword = async (token, to) => {
  const link = `${env.CLIENT_URL}/reset-password?token=${token}`;
  return await transport.sendMail({
    from: env.SMTP_FROM,
    to,
    subject: "Đặt lại mật khẩu",
    text: `Mở link sau để đặt lại mât khẩu, link có hạn sau 15 phút: ${link}`,
    html: `<p>Link có hạn 15 phút: <a href="${link}">Đặt lại mật khẩu</a></p>`,
  });
};
