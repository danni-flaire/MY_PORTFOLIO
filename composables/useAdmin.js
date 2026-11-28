export const useAdmin = () => {
  const admin = useState("admin_user", () => null);
  const loading = useState("admin_loading", () => true);

  const fetchSession = async () => {
    loading.value = true;
    try {
      const data = await $fetch("/api/auth/session");
      admin.value = data?.admin || null;
    } catch {
      admin.value = null;
    } finally {
      loading.value = false;
    }
    return admin.value;
  };

  const login = async (email, password) => {
    const data = await $fetch("/api/auth/login", {
      method: "POST",
      body: { email, password },
    });
    admin.value = data.admin;
    return data.admin;
  };

  const logout = async () => {
    try {
      await $fetch("/api/auth/logout", { method: "POST" });
    } finally {
      admin.value = null;
      navigateTo("/admin/login");
    }
  };

  return {
    admin,
    loading,
    fetchSession,
    login,
    logout,
  };
};
