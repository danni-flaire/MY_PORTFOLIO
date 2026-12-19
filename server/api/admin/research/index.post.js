import { saveResearch } from "../../../utils/research.js";
import { invalidatePublicData } from "../../../utils/public-data.js";
export default defineEventHandler(async (event) => {
  const research = await saveResearch(await readBody(event));
  invalidatePublicData();
  return { research };
});
