import { prisma } from "../../utils/prisma.js";

export default defineEventHandler(async () => {
  const settings = await prisma.sectionSettings.upsert({
    where: { id: "default" },
    update: {},
    create: { id: "default" },
  });
  return { settings };
});
