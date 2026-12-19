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

  const fetchWriting = async () => {
    return useFetch("/api/public/writing", { key: "writing-list" });
  };

  const fetchWritingPost = async (slug) => {
    return useFetch(`/api/public/writing/${slug}`, { key: `writing-${slug}` });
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

  const fetchAdminWriting = async () => {
    return $fetch("/api/admin/writing");
  };

  const fetchAdminWritingPost = async (id) => {
    return $fetch(`/api/admin/writing/${id}`);
  };

  const createAdminWritingPost = async (data) => {
    return $fetch("/api/admin/writing", { method: "POST", body: data });
  };

  const updateAdminWritingPost = async (id, data) => {
    return $fetch(`/api/admin/writing/${id}`, { method: "PATCH", body: data });
  };

  const deleteAdminWritingPost = async (id) => {
    return $fetch(`/api/admin/writing/${id}`, { method: "DELETE" });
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

  const fetchAdminExperiences = async () => {
    return $fetch("/api/admin/experience");
  };

  const createAdminExperience = async (data) => {
    return $fetch("/api/admin/experience", { method: "POST", body: data });
  };

  const updateAdminExperience = async (id, data) => {
    return $fetch(`/api/admin/experience/${id}`, { method: "PATCH", body: data });
  };

  const deleteAdminExperience = async (id) => {
    return $fetch(`/api/admin/experience/${id}`, { method: "DELETE" });
  };

  const reorderAdminExperiences = async (ids) => {
    return $fetch("/api/admin/experience/reorder", { method: "POST", body: { ids } });
  };

  const fetchAdminMetrics = async () => {
    return $fetch("/api/admin/metrics");
  };

  const fetchAdminSectionSettings = async () => {
    return $fetch("/api/admin/sections");
  };

  const updateAdminSectionSettings = async (data) => {
    return $fetch("/api/admin/sections", {
      method: "PATCH",
      body: data,
    });
  };

  const createAdminMetric = async (data) => {
    return $fetch("/api/admin/metrics", {
      method: "POST",
      body: data,
    });
  };

  const updateAdminMetric = async (id, data) => {
    return $fetch(`/api/admin/metrics/${id}`, {
      method: "PATCH",
      body: data,
    });
  };

  const deleteAdminMetric = async (id) => {
    return $fetch(`/api/admin/metrics/${id}`, {
      method: "DELETE",
    });
  };

  const reorderAdminMetrics = async (ids) => {
    return $fetch("/api/admin/metrics/reorder", {
      method: "POST",
      body: { ids },
    });
  };

  const fetchAdminMarquee = async () => {
    return $fetch("/api/admin/marquee");
  };

  const createAdminMarqueeItem = async (data) => {
    return $fetch("/api/admin/marquee", {
      method: "POST",
      body: data,
    });
  };

  const updateAdminMarqueeItem = async (id, data) => {
    return $fetch(`/api/admin/marquee/${id}`, {
      method: "PATCH",
      body: data,
    });
  };

  const deleteAdminMarqueeItem = async (id) => {
    return $fetch(`/api/admin/marquee/${id}`, {
      method: "DELETE",
    });
  };

  const reorderAdminMarquee = async (ids) => {
    return $fetch("/api/admin/marquee/reorder", {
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
    fetchWriting,
    fetchWritingPost,
    fetchAdminStats,
    fetchAdminProjects,
    fetchAdminProject,
    createAdminProject,
    updateAdminProject,
    deleteAdminProject,
    fetchAdminWriting,
    fetchAdminWritingPost,
    createAdminWritingPost,
    updateAdminWritingPost,
    deleteAdminWritingPost,
    fetchAdminTools,
    createAdminTool,
    updateAdminTool,
    deleteAdminTool,
    reorderAdminTools,
    fetchAdminExperiences,
    createAdminExperience,
    updateAdminExperience,
    deleteAdminExperience,
    reorderAdminExperiences,
    fetchAdminMetrics,
    fetchAdminSectionSettings,
    updateAdminSectionSettings,
    createAdminMetric,
    updateAdminMetric,
    deleteAdminMetric,
    reorderAdminMetrics,
    fetchAdminMarquee,
    createAdminMarqueeItem,
    updateAdminMarqueeItem,
    deleteAdminMarqueeItem,
    reorderAdminMarquee,
    fetchAdminProfile,
    updateAdminProfile,
    fetchAdminSeo,
    updateAdminSeo,
    changeAdminPassword,
  };
};
