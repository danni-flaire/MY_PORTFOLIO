<script setup>
const route = useRoute();
const router = useRouter();
const { admin, loading, fetchSession, logout } = useAdmin();
const { theme, toggleTheme } = useTheme();

onMounted(async () => {
  await fetchSession();
  if (!admin.value && route.path !== "/admin/login") {
    router.replace("/admin/login");
  }
});
</script>

<template>
  <div class="admin-layout">
    <header v-if="admin" class="admin-header">
      <div class="admin-header-inner">
        <div class="admin-brand">
          <NuxtLink to="/admin" class="admin-brand-title"
            >Danni Flaire · Admin</NuxtLink
          >
        </div>

        <nav class="admin-nav">
          <NuxtLink
            to="/admin"
            class="admin-nav-link"
            :class="{ 'is-active': route.path === '/admin' }"
            >Overview</NuxtLink
          >
          <NuxtLink
            to="/admin/projects"
            class="admin-nav-link"
            :class="{ 'is-active': route.path.startsWith('/admin/projects') }"
            >Projects</NuxtLink
          >
          <NuxtLink
            to="/admin/research"
            class="admin-nav-link"
            :class="{ 'is-active': route.path.startsWith('/admin/research') }"
            >Research</NuxtLink
          >
          <NuxtLink
            to="/admin/writing"
            class="admin-nav-link"
            :class="{ 'is-active': route.path.startsWith('/admin/writing') }"
            >Writing</NuxtLink
          >
          <NuxtLink
            to="/admin/tools"
            class="admin-nav-link"
            :class="{ 'is-active': route.path.startsWith('/admin/tools') }"
            >Stack</NuxtLink
          >
          <NuxtLink
            to="/admin/experience"
            class="admin-nav-link"
            :class="{ 'is-active': route.path.startsWith('/admin/experience') }"
            >Experience</NuxtLink
          >
          <NuxtLink
            to="/admin/metrics"
            class="admin-nav-link"
            :class="{ 'is-active': route.path.startsWith('/admin/metrics') }"
            >Metrics</NuxtLink
          >
          <NuxtLink
            to="/admin/marquee"
            class="admin-nav-link"
            :class="{ 'is-active': route.path.startsWith('/admin/marquee') }"
            >Built &amp; Shipped</NuxtLink
          >
          <NuxtLink
            to="/admin/sections"
            class="admin-nav-link"
            :class="{ 'is-active': route.path.startsWith('/admin/sections') }"
            >Section Settings</NuxtLink
          >
          <NuxtLink
            to="/admin/profile"
            class="admin-nav-link"
            :class="{ 'is-active': route.path.startsWith('/admin/profile') }"
            >Profile</NuxtLink
          >
          <NuxtLink
            to="/admin/seo"
            class="admin-nav-link"
            :class="{ 'is-active': route.path.startsWith('/admin/seo') }"
            >SEO</NuxtLink
          >
        </nav>

        <div class="admin-actions">
          <button
            @click="toggleTheme"
            class="admin-theme-btn"
            aria-label="Toggle theme"
          >
            {{ theme === "dark" ? "☀ Light" : "☾ Dark" }}
          </button>
          <NuxtLink to="/" target="_blank" class="admin-view-site"
            >View Site ↗</NuxtLink
          >
          <button @click="logout" class="admin-logout-btn">Log Out</button>
        </div>
      </div>
    </header>

    <main class="admin-main">
      <div v-if="loading" class="admin-loading">
        <p>Loading session...</p>
      </div>
      <slot v-else />
    </main>
  </div>
</template>

<style scoped>
.admin-layout {
  min-height: 100vh;
  background-color: var(--bg-primary);
  color: var(--text-primary);
}

.admin-header {
  border-bottom: 1px solid var(--border-subtle);
  background-color: var(--bg-secondary);
}

.admin-header-inner {
  max-width: 1440px;
  margin: 0 auto;
  padding: 0 1.5rem;
  height: 3.75rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.admin-brand-title {
  font-family: var(--font-mono);
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--text-primary);
}

.admin-nav {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

.admin-nav-link {
  font-size: 0.8125rem;
  color: var(--text-secondary);
  transition: color 0.15s ease;
}

.admin-nav-link:hover,
.admin-nav-link.is-active {
  color: var(--text-primary);
  font-weight: 500;
}

.admin-actions {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.admin-theme-btn,
.admin-view-site,
.admin-logout-btn {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  padding: 0.35rem 0.65rem;
  border-radius: 4px;
  background-color: var(--bg-subtle);
  border: 1px solid var(--border-subtle);
  color: var(--text-secondary);
  transition: all 0.15s ease;
}

.admin-theme-btn:hover,
.admin-view-site:hover {
  color: var(--text-primary);
  border-color: var(--border-strong);
}

.admin-logout-btn:hover {
  background-color: var(--danger-subtle);
  color: var(--danger);
  border-color: var(--danger);
}

.admin-main {
  max-width: 1440px;
  margin: 0 auto;
  padding: 2.5rem 1.5rem 5rem;
}

.admin-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 50vh;
  font-family: var(--font-mono);
  color: var(--text-muted);
}

@media (max-width: 1024px) {
  .admin-header-inner {
    flex-wrap: wrap;
    height: auto;
    padding: 0.75rem 1.25rem;
    gap: 0.65rem;
  }

  .admin-nav {
    order: 3;
    width: 100%;
    overflow-x: auto;
    flex-wrap: nowrap;
    gap: 1.25rem;
    padding-bottom: 0.35rem;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
  }

  .admin-nav::-webkit-scrollbar {
    display: none;
  }

  .admin-nav-link {
    white-space: nowrap;
  }

  .admin-main {
    padding: 1.75rem 1.25rem 4rem;
  }
}

@media (max-width: 640px) {
  .admin-header-inner {
    padding: 0.65rem 1rem;
  }

  .admin-brand-title {
    font-size: 0.8rem;
  }

  .admin-actions {
    gap: 0.5rem;
  }

  .admin-theme-btn,
  .admin-view-site,
  .admin-logout-btn {
    font-size: 0.7rem;
    padding: 0.3rem 0.5rem;
  }
}
</style>
