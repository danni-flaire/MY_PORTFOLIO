import { invalidatePublicData } from "../../../utils/public-data.js";
import { saveWritingPost } from "../../../utils/writing.js";

export default defineEventHandler(async (event) => {
  const post = await saveWritingPost(
    await readBody(event),
    getRouterParam(event, "id"),
  );
  invalidatePublicData();
  return { post };
});
