export default defineEventHandler(async (event) => {
  clearAdminSession(event);
  return { authenticated: false };
});
