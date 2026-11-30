import { z } from "zod";
import { prisma } from "../../utils/prisma.js";
import { invalidatePublicData } from "../../utils/public-data.js";

const schema = z.object({
  metricsHeading: z.string().trim().max(120),
  metricsKicker: z.string().trim().max(80),
  marqueeHeading: z.string().trim().max(120),
  marqueeKicker: z.string().trim().max(80),
});

export default defineEventHandler(async (event) => {
  const result = schema.safeParse((await readBody(event)) || {});
  if (!result.success) {
    const fields = {};
    for (const issue of result.error.issues) {
      const key = String(issue.path[0] || "form");
      if (!fields[key]) fields[key] = issue.message;
    }
    invalid(fields);
  }

  const settings = await prisma.sectionSettings.upsert({
    where: { id: "default" },
    update: result.data,
    create: { id: "default", ...result.data },
  });
  invalidatePublicData();
  return { settings };
});
