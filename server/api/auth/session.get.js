export default defineEventHandler(async (event) => {
  const admin = await readSession(event);
  if (!admin) return { authenticated: false };
  return { authenticated: true, email: admin.email };
});
