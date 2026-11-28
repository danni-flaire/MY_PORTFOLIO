import { prisma } from "../../../utils/prisma.js";

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, "id");
  const experience = await prisma.experience.findUnique({ where: { id } });
  if (!experience) {
    throw createError({ statusCode: 404, statusMessage: "Experience entry not found." });
  }
  return { experience };
});
