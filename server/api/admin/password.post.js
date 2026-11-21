export default defineEventHandler(async (event) => {
  const admin = await requireAdmin(event);
  const parsed = parsePasswordChange(await readBody(event));
  if (!parsed.ok) invalid(parsed.fields);
  const matches = await verifyPassword(parsed.data.currentPassword, admin.passwordHash);
  if (!matches) invalid({ currentPassword: "Current password is incorrect." });
  const passwordHash = await hashPassword(parsed.data.newPassword);
  const updated = await prisma.admin.update({
    where: { id: admin.id },
    data: { passwordHash, tokenVersion: { increment: 1 } },
  });
  setSession(event, updated);
  return { ok: true };
});
