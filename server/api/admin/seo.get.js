export default defineEventHandler(async () => {
  const seo = await prisma.seoSettings.findUnique({ where: { id: "default" } });
  if (!seo) throw createError({ statusCode: 404, statusMessage: "SEO settings not found." });
  return { seo };
});
