import { getRequestHeader, readBody, setCookie, createError } from "h3";
import { prisma } from "~/server/utils/prisma";
import { setSession, hashPassword, verifyPassword } from "~/server/utils/auth";
import { parseLogin } from "~/server/utils/validators";

const attempts = new Map();

function limited(event) {
  const forwarded = getRequestHeader(event, "x-forwarded-for") || "";
  const ip = forwarded.split(",")[0].trim() || "local";
  const now = Date.now();
  const current = attempts.get(ip);
  const entry = !current || current.reset < now ? { count: 0, reset: now + 5 * 60 * 1000 } : current;
  entry.count += 1;
  attempts.set(ip, entry);
  return entry.count > 50;
}

export default defineEventHandler(async (event) => {
  if (limited(event)) {
    throw createError({ statusCode: 429, statusMessage: "Too many attempts. Try again later." });
  }
  const parsed = parseLogin(await readBody(event));
  if (!parsed.ok) {
    throw createError({
      statusCode: 400,
      statusMessage: "Enter your email and password.",
      data: { fields: parsed.fields },
    });
  }

  const admin = await prisma.admin.findUnique({ where: { email: parsed.data.email.toLowerCase() } });
  if (!admin) {
    // Timing attack mitigation: always run verifyPassword
    await verifyPassword(parsed.data.password, await hashPassword("invalid-login-placeholder"));
    throw createError({ statusCode: 401, statusMessage: "Email or password is incorrect." });
  }

  const valid = await verifyPassword(parsed.data.password, admin.passwordHash);
  if (!valid) {
    throw createError({ statusCode: 401, statusMessage: "Email or password is incorrect." });
  }

  setSession(event, admin);
  return { admin: { id: admin.id, email: admin.email } };
});
