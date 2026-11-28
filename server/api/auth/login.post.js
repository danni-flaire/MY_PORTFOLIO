const attempts = new Map();
let placeholderHash = "";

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
  if (!placeholderHash) placeholderHash = await hashPassword("invalid-login-placeholder");
  const valid = await verifyPassword(parsed.data.password, admin?.passwordHash || placeholderHash);
  if (!admin || !valid) {
    throw createError({ statusCode: 401, statusMessage: "Email or password is incorrect." });
  }

  setSession(event, admin);
  return { authenticated: true };
});
