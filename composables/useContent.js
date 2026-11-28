export const useContent = () => {
  // Public Data Fetchers
  const fetchHome = async () => {
    return useFetch("/api/public/home", { key: "home-content" });
  };

  const fetchProjects = async () => {
    return useFetch("/api/public/projects", { key: "projects-list" });
  };

  const fetchProject = async (slug) => {
    return useFetch(`/api/public/projects/${slug}`, { key: `project-${slug}` });
  };

  const fetchTools = async () => {
    return useFetch("/api/public/tools", { key: "tools-list" });
  };

  const fetchAbout = async () => {
    return useFetch("/api/public/about", { key: "about-content" });
  };

  const fetchContact = async () => {
    return useFetch("/api/public/contact", { key: "contact-content" });
  };

  // Admin Data Fetchers & Mutations
  const fetchAdminStats = async () => {
    return $fetch("/api/admin/stats");
  };

  const fetchAdminProjects = async () => {
    return $fetch("/api/admin/projects");
  };

  const fetchAdminProject = async (id) => {
    return $fetch(`/api/admin/projects/${id}`);
  };

  const createAdminProject = async (data) => {
    return $fetch("/api/admin/projects", {
      method: "POST",
      body: data,
    });
  };

  const updateAdminProject = async (id, data) => {
    return $fetch(`/api/admin/projects/${id}`, {
      method: "PATCH",
      body: data,
    });
  };

  const deleteAdminProject = async (id) => {
    return $fetch(`/api/admin/projects/${id}`, {
      method: "DELETE",
    });
  };

  const fetchAdminTools = async () => {
    return $fetch("/api/admin/tools");
  };

  const createAdminTool = async (data) => {
    return $fetch("/api/admin/tools", {
      method: "POST",
      body: data,
    });
  };

  const updateAdminTool = async (id, data) => {
    return $fetch(`/api/admin/tools/${id}`, {
      method: "PATCH",
      body: data,
    });
  };

  const deleteAdminTool = async (id) => {
    return $fetch(`/api/admin/tools/${id}`, {
      method: "DELETE",
    });
  };

  const reorderAdminTools = async (ids) => {
    return $fetch("/api/admin/tools/reorder", {
      method: "POST",
      body: { ids },
    });
  };

  const fetchAdminProfile = async () => {
    return $fetch("/api/admin/profile");
  };

  const updateAdminProfile = async (data) => {
    return $fetch("/api/admin/profile", {
      method: "PATCH",
      body: data,
    });
  };

  const fetchAdminSeo = async () => {
    return $fetch("/api/admin/seo");
  };

  const updateAdminSeo = async (data) => {
    return $fetch("/api/admin/seo", {
      method: "PATCH",
      body: data,
    });
  };

  const changeAdminPassword = async (currentPassword, newPassword) => {
    return $fetch("/api/admin/password", {
      method: "POST",
      body: { currentPassword, newPassword },
    });
  };

  return {
    fetchHome,
    fetchProjects,
    fetchProject,
    fetchTools,
    fetchAbout,
    fetchContact,
    fetchAdminStats,
    fetchAdminProjects,
    fetchAdminProject,
    createAdminProject,
    updateAdminProject,
    deleteAdminProject,
    fetchAdminTools,
    createAdminTool,
    updateAdminTool,
    deleteAdminTool,
    reorderAdminTools,
    fetchAdminProfile,
    updateAdminProfile,
    fetchAdminSeo,
    updateAdminSeo,
    changeAdminPassword,
  };
};
