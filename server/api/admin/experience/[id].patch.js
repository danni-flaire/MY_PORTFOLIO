import { prisma } from "../../../utils/prisma.js";
import { parseExperience } from "../../../utils/validators.js";
import { invalid } from "../../../utils/projects.js";
import { invalidatePublicData } from "../../../utils/public-data.js";

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, "id");
  const existing = await prisma.experience.findUnique({ where: { id } });
  if (!existing) {
    throw createError({ statusCode: 404, statusMessage: "Experience entry not found." });
  }

  const parsed = parseExperience(await readBody(event));
  if (!parsed.ok) invalid(parsed.fields);

  if (parsed.data.current) {
    await prisma.profile.update({
      where: { id: "default" },
      data: {
        currentCompany: parsed.data.company,
        currentCompanyRole: parsed.data.role,
        currentCompanyUrl: parsed.data.websiteUrl || "",
      },
    }).catch(() => {});
  }

  const experience = await prisma.experience.update({
    where: { id },
    data: parsed.data,
  });

  invalidatePublicData();
  return { experience };
});
