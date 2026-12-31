import { SignJWT } from "jose";
import { createHash, randomBytes } from "crypto";
import { env } from "../config/env.js";
const accessSecretKey = new TextEncoder().encode(env.JWT_SECRET);
const isProd = env.NODE_ENV;

export const cookieOption = {
  httpOnly: true,
  secure: isProd,
  sameSite: isProd ? "none" : "lax",
  path: "/",
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 ngày
};

const REFRESH__TTL_MS = 7 * 24 * 60 * 60 * 1000;
const RESET__TTL_MS = 15 * 60 * 1000;
export async function generateTokens(payload, expiresInMins) {
  const parsed = Number(expiresInMins);
  const mins = Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 60;
  const accessToken = await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setSubject(String(payload.id))
    .setExpirationTime(`${mins}m`)
    .sign(accessSecretKey);

  return { accessToken };
}

export function hashToken(token) {
  return createHash("sha256").update(token).digest("hex");
}
function createOpaqueToken(ttlMs) {
  const rawToken = randomBytes(32).toString("base64url");
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + ttlMs);

  return { rawToken, tokenHash, expiresAt };
}

export function generateRefreshToken() {
  return createOpaqueToken(REFRESH__TTL_MS);
}

export function generateResetToken() {
  return createOpaqueToken(RESET__TTL_MS);
}
