export default defineEventHandler(async (event) => {
  const admin = await readSession(event);
  if (!admin) return { admin: null };
  return { admin: { id: admin.id, email: admin.email } };
});
