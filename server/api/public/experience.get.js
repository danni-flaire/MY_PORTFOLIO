import { publicData } from "../../utils/public-data.js";

export default defineEventHandler(async () => {
  const { experiences } = await publicData();
  return { experiences };
});
