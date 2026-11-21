import { createHmac, timingSafeEqual } from "node:crypto";
import bcrypt from "bcryptjs";

const COOKIE = "df_session";
const MAX_AGE = 60 * 60 * 24 * 14;

function sessionSecret() {
  const value =
    useRuntimeConfig().sessionSecret ||
    process.env.NUXT_SESSION_SECRET ||
    process.env.SESSION_SECRET;
  if (!value || value.length < 32) {
    throw createError({
      statusCode: 500,
      statusMessage: "Session secret is not configured.",
    });
  }
  return value;
}

function sign(payload) {
  return createHmac("sha256", sessionSecret()).update(payload).digest("base64url");
}

function cookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  };
}

export function setSession(event, admin) {
  const payload = Buffer.from(
    JSON.stringify({
      sub: admin.id,
      tv: admin.tokenVersion,
      exp: Date.now() + MAX_AGE * 1000,
    }),
  ).toString("base64url");
  setCookie(event, COOKIE, `${payload}.${sign(payload)}`, {
    ...cookieOptions(),
    maxAge: MAX_AGE,
  });
}

export function clearAdminSession(event) {
  deleteCookie(event, COOKIE, cookieOptions());
}

export async function readSession(event) {
  const token = getCookie(event, COOKIE);
  if (!token || !token.includes(".")) return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;
  const expected = sign(payload);
  const actualBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);
  if (actualBuffer.length !== expectedBuffer.length || !timingSafeEqual(actualBuffer, expectedBuffer)) {
    return null;
  }
  let data;
  try {
    data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
  } catch {
    return null;
  }
  if (!data?.sub || !data.exp || data.exp < Date.now()) return null;
  const admin = await prisma.admin.findUnique({ where: { id: data.sub } });
  if (!admin || admin.tokenVersion !== data.tv) return null;
  return admin;
}

export async function requireAdmin(event) {
  const admin = await readSession(event);
  if (!admin) {
    throw createError({ statusCode: 401, statusMessage: "Unauthorized." });
  }
  return admin;
}

export async function verifyPassword(password, hash) {
  return bcrypt.compare(password, hash);
}

export async function hashPassword(password) {
  return bcrypt.hash(password, 12);
}
