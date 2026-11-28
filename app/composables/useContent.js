/**
 * useContent() — Single composable for all content reads.
 * Abstracts the underlying API (PostgreSQL via Prisma server routes).
 * All public and admin reads pass through this layer.
 */

export function useContent() {

  /* ---- PUBLIC ---- */

  async function fetchHome(opts = {}) {
    const { data, error } = await useFetch("/api/public/home", opts);
    if (error.value || !data.value) {
      throw createError({
        statusCode: error.value?.statusCode || 500,
        statusMessage: error.value?.statusMessage || "Failed to load content.",
      });
    }
    return data;
  }

  async function fetchProjects(opts = {}) {
    const { data, error } = await useFetch("/api/public/projects", opts);
    if (error.value || !data.value) {
      throw createError({
        statusCode: error.value?.statusCode || 500,
        statusMessage: error.value?.statusMessage || "Failed to load projects.",
      });
    }
    return data;
  }

  async function fetchProject(slug, opts = {}) {
    const { data, error } = await useFetch(`/api/public/projects/${slug}`, opts);
    if (error.value || !data.value) {
      throw createError({
        statusCode: error.value?.statusCode || 404,
        statusMessage: error.value?.statusMessage || "Project not found.",
      });
    }
    return data;
  }

  async function fetchTools(opts = {}) {
    const { data, error } = await useFetch("/api/public/tools", opts);
    if (error.value || !data.value) {
      throw createError({
        statusCode: error.value?.statusCode || 500,
        statusMessage: error.value?.statusMessage || "Failed to load tools.",
      });
    }
    return data;
  }

  async function fetchAbout(opts = {}) {
    const { data, error } = await useFetch("/api/public/about", opts);
    if (error.value || !data.value) {
      throw createError({
        statusCode: error.value?.statusCode || 500,
        statusMessage: error.value?.statusMessage || "Failed to load profile.",
      });
    }
    return data;
  }

  async function fetchContact(opts = {}) {
    const { data, error } = await useFetch("/api/public/contact", opts);
    if (error.value || !data.value) {
      throw createError({
        statusCode: error.value?.statusCode || 500,
        statusMessage: error.value?.statusMessage || "Failed to load contact info.",
      });
    }
    return data;
  }

  async function fetchExperience(opts = {}) {
    const { data, error } = await useFetch("/api/public/experience", opts);
    if (error.value || !data.value) {
      throw createError({
        statusCode: error.value?.statusCode || 500,
        statusMessage: error.value?.statusMessage || "Failed to load experience.",
      });
    }
    return data;
  }

  /* ---- ADMIN ---- */

  async function adminFetch(url, options = {}) {
    try {
      return await $fetch(url, options);
    } catch (error) {
      const data = error?.data || {};
      const nested = data.data || {};
      throw {
        message: data.statusMessage || data.message || error?.statusMessage || "Something went wrong.",
        fields: data.fields || nested.fields || {},
      };
    }
  }

  return {
    fetchHome,
    fetchProjects,
    fetchProject,
    fetchTools,
    fetchAbout,
    fetchContact,
    fetchExperience,
    adminFetch,
  };
}
