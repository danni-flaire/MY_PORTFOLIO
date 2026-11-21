export default defineNuxtRouteMiddleware(async (to) => {
  if (!to.path.startsWith("/admin")) return;
  const headers = import.meta.server ? useRequestHeaders(["cookie"]) : undefined;
  const session = await $fetch("/api/auth/session", { headers }).catch(() => ({ authenticated: false }));
  if (to.path === "/admin/login") {
    if (session.authenticated) return navigateTo("/admin");
    return;
  }
  if (!session.authenticated) return navigateTo("/admin/login");
});
