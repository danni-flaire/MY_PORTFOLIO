export default defineEventHandler(async (event) => {
  const parsed = parseSeo(await readBody(event));
  if (!parsed.ok) invalid(parsed.fields);
  const seo = await prisma.seoSettings.update({ where: { id: "default" }, data: parsed.data });
  return { seo };
});
