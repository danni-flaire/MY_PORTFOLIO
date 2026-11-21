export default defineEventHandler(async () => {
  const profile = await prisma.profile.findUnique({ where: { id: "default" } });
  if (!profile) throw createError({ statusCode: 404, statusMessage: "Profile not found." });
  return { profile };
});
