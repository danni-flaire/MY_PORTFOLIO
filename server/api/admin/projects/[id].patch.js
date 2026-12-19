import { invalidatePublicData } from "../../../utils/public-data.js";

export default defineEventHandler(async (event) => {
  const project = await saveProject(await readBody(event), getRouterParam(event, "id"));
  invalidatePublicData();
  return { project };
});
