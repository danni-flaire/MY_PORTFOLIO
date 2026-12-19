import { invalidatePublicData } from "../../utils/public-data.js";

export default defineEventHandler(async (event) => {
  const parsed = parseProfile(await readBody(event));
  if (!parsed.ok) invalid(parsed.fields);
  const existing = await prisma.profile.findUnique({ where: { id: "default" } });
  const data = Object.fromEntries(Object.entries(parsed.data).map(([key, value]) => [
    key,
    value === "" && existing && ["displayName", "professionalTitle", "heroName", "heroTitle"].includes(key)
      ? existing[key]
      : value,
  ]));
  const profile = await prisma.profile.update({ where: { id: "default" }, data });
  invalidatePublicData();
  return { profile };
});
