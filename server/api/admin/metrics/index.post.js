import { prisma } from "../../../utils/prisma.js";
import { invalidatePublicData } from "../../../utils/public-data.js";
import { parseMetric } from "../../../utils/validators.js";

export default defineEventHandler(async (event) => {
  const parsed = parseMetric(await readBody(event));
  if (!parsed.ok) invalid(parsed.fields);

  const count = await prisma.metric.count();
  const metric = await prisma.metric.create({
    data: {
      ...parsed.data,
      isActive: Boolean(parsed.data.category && parsed.data.isActive),
      displayOrder: count,
    },
  });
  invalidatePublicData();
  return { metric };
});
