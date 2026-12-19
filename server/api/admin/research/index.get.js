import { researchOrder } from "../../../utils/research.js";
export default defineEventHandler(async () => {
  const research = await prisma.research.findMany({ orderBy: researchOrder });
  return { research };
});
