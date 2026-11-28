import { prisma } from "../../../utils/prisma.js";

export default defineEventHandler(async () => {
  const experiences = await prisma.experience.findMany({
    orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
  });
  return { experiences };
});
