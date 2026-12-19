import { invalidatePublicData } from "../../utils/public-data.js";

export default defineEventHandler(async (event) => {
  const parsed = parseSeo(await readBody(event));
  if (!parsed.ok) invalid(parsed.fields);
  const seo = await prisma.seoSettings.update({ where: { id: "default" }, data: parsed.data });
  invalidatePublicData();
  return { seo };
});
