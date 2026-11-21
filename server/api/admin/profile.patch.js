export default defineEventHandler(async (event) => {
  const parsed = parseProfile(await readBody(event));
  if (!parsed.ok) invalid(parsed.fields);
  const profile = await prisma.profile.update({ where: { id: "default" }, data: parsed.data });
  return { profile };
});
