export default defineEventHandler(async (event) => {
  const project = await saveProject(await readBody(event));
  return { project };
});
