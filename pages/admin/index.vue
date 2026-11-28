<script setup>
definePageMeta({
  layout: "admin",
});

const { fetchAdminStats } = useContent();

const stats = ref({
  totalProjects: 0,
  publishedProjects: 0,
  featuredProjects: 0,
  inProgressProjects: 0,
  totalTools: 0,
});

const loading = ref(true);

onMounted(async () => {
  try {
    const data = await fetchAdminStats();
    if (data?.stats) {
      stats.value = data.stats;
    }
  } catch (err) {
    console.error("Error fetching admin stats:", err);
  } finally {
    loading.value = false;
  }
});

useHead({
  title: "Admin Dashboard — Danni Flaire",
  meta: [{ name: "robots", content: "noindex, nofollow" }],
});
</script>

<template>
  <div class="admin-dashboard-page">
    <div class="dashboard-header">
      <h1 class="page-title">Dashboard Overview</h1>
      <p class="page-sub">
        Central control system for projects, tools, profile identity and SEO.
      </p>
    </div>

    <div v-if="loading" class="dashboard-loading">
      <span>Loading operational metrics...</span>
    </div>

    <div v-else class="metrics-grid">
      <div class="metric-card">
        <span class="metric-label">Total Projects</span>
        <span class="metric-val">{{ stats.totalProjects }}</span>
        <span class="metric-note">{{ stats.publishedProjects }} Published</span>
      </div>

      <div class="metric-card">
        <span class="metric-label">In Progress</span>
        <span class="metric-val">{{ stats.inProgressProjects }}</span>
        <span class="metric-note">Active Development</span>
      </div>

      <div class="metric-card">
        <span class="metric-label">Featured Projects</span>
        <span class="metric-val">{{ stats.featuredProjects }}</span>
        <span class="metric-note">Homepage priority</span>
      </div>

      <div class="metric-card">
        <span class="metric-label">Total Tools</span>
        <span class="metric-val">{{ stats.totalTools }}</span>
        <span class="metric-note">Active Stack</span>
      </div>
    </div>

    <div class="quick-links-section">
      <h2 class="section-title">Quick Actions</h2>
      <div class="quick-links-grid">
        <NuxtLink to="/admin/projects" class="quick-action-card">
          <h3>Manage Projects →</h3>
          <p>
            Create, update, publish or archive portfolio work and manage
            technical case studies.
          </p>
        </NuxtLink>

        <NuxtLink to="/admin/tools" class="quick-action-card">
          <h3>Manage Tools →</h3>
          <p>
            Update technologies, categorize frameworks, and reorder engineering
            tools.
          </p>
        </NuxtLink>

        <NuxtLink to="/admin/profile" class="quick-action-card">
          <h3>Edit Profile →</h3>
          <p>
            Update your biography, engineering title, availability status, and
            social channels.
          </p>
        </NuxtLink>

        <NuxtLink to="/admin/seo" class="quick-action-card">
          <h3>SEO & Search Presences →</h3>
          <p>
            Manage meta titles, descriptions, canonical URL, and search engine
            verification tokens.
          </p>
        </NuxtLink>
      </div>
    </div>
  </div>
</template>

<style scoped>
.admin-dashboard-page {
  display: flex;
  flex-direction: column;
  gap: 3rem;
}

.dashboard-header {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.page-title {
  font-family: var(--font-display);
  font-size: 2.25rem;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.page-sub {
  color: var(--text-secondary);
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 1.5rem;
}

.metric-card {
  padding: 1.75rem;
  border-radius: 12px;
  background-color: var(--bg-secondary);
  border: 1px solid var(--border-subtle);
  display: flex;
  flex-direction: column;
}

.metric-label {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  text-transform: uppercase;
  color: var(--text-muted);
  margin-bottom: 0.75rem;
}

.metric-val {
  font-size: 2.5rem;
  font-weight: 700;
  line-height: 1;
  color: var(--text-primary);
  margin-bottom: 0.5rem;
}

.metric-note {
  font-size: 0.8125rem;
  color: var(--text-secondary);
}

.quick-links-section {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.section-title {
  font-size: 1.25rem;
  font-weight: 600;
}

.quick-links-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1.5rem;
}

.quick-action-card {
  padding: 1.75rem;
  border-radius: 12px;
  background-color: var(--bg-secondary);
  border: 1px solid var(--border-subtle);
  transition: all 0.2s ease;
  color: var(--text-primary);
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.quick-action-card:hover {
  transform: translateY(-2px);
  border-color: var(--border-strong);
}

.quick-action-card h3 {
  font-size: 1.15rem;
  font-weight: 600;
}

.quick-action-card p {
  font-size: 0.875rem;
  color: var(--text-secondary);
  line-height: 1.5;
}
</style>
