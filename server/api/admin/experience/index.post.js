import { prisma } from "../../../utils/prisma.js";
import { parseExperience } from "../../../utils/validators.js";
import { invalid } from "../../../utils/projects.js";
import { invalidatePublicData } from "../../../utils/public-data.js";

export default defineEventHandler(async (event) => {
  const parsed = parseExperience(await readBody(event));
  if (!parsed.ok) invalid(parsed.fields);

  // If this is set as current, update profile's currentCompany if empty or requested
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

  const count = await prisma.experience.count();
  const experience = await prisma.experience.create({
    data: {
      ...parsed.data,
      displayOrder: count,
    },
  });

  invalidatePublicData();
  return { experience };
});
