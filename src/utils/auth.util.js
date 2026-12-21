import { SignJWT } from "jose";
const accessSecretKey = new TextEncoder().encode(process.env.JWT_SECRET);
const refreshSecretKey = new TextEncoder().encode(
  process.env.JWT_REFRESH_SECRET,
);
const isProd = process.env.NODE_ENV === "production";

export const cookieOption = {
  httpOnly: true,
  secure: isProd,
  sameSite: isProd ? "none" : "lax",
  path: "/",
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 ngày
};

export async function generateTokens(payload, expiresInMins = 30) {
  const mins = Number(expiresInMins);
  const validMins =
    Number.isInteger(mins) && mins >= 1 && mins <= 1440 ? mins : 30;

  const accessToken = await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${validMins}m`)
    .sign(accessSecretKey);

  const refreshToken = await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(refreshSecretKey);

  return { accessToken, refreshToken };
}
