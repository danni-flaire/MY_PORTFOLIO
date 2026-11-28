<script setup>
import { computed } from 'vue';
import { PhSun, PhMoon, PhList, PhX, PhArrowUpRight } from '@phosphor-icons/vue';

const route = useRoute();
const { theme, toggleTheme } = useTheme();
const mobileOpen = ref(false);

const { data: headerProfileData } = useFetch("/api/public/contact");
const headerProfile = computed(() => headerProfileData.value?.profile || {});

const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'Projects', to: '/projects' },
  { label: 'Tools', to: '/tools' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
];

const toggleMobile = () => {
  mobileOpen.value = !mobileOpen.value;
};

watch(() => route.path, () => {
  mobileOpen.value = false;
});
</script>

<template>
  <header class="site-header">
    <div class="header-inner container-wide">
      <div class="brand">
        <NuxtLink to="/" class="brand-link" aria-label="Danni Flaire homepage">
          <span class="brand-name">Danni Flaire</span>
          <span class="brand-sub">Software · AI Engineer</span>
        </NuxtLink>
      </div>

      <nav class="desktop-nav" aria-label="Main Navigation">
        <ul class="nav-list">
          <li v-for="link in navLinks" :key="link.to">
            <NuxtLink
              :to="link.to"
              class="nav-link"
              :class="{ 'is-active': route.path === link.to || (link.to !== '/' && route.path.startsWith(link.to)) }"
            >
              {{ link.label }}
            </NuxtLink>
          </li>
        </ul>
      </nav>

      <div class="header-actions">
        <a
          v-if="headerProfile.githubUrl"
          :href="headerProfile.githubUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="nav-github-link"
          aria-label="GitHub Profile"
        >
          <span>GitHub</span>
          <PhArrowUpRight :size="14" weight="bold" />
        </a>

        <button
          @click="toggleTheme"
          class="theme-toggle-btn"
          :aria-label="theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'"
        >
          <PhSun v-if="theme === 'dark'" :size="18" weight="bold" />
          <PhMoon v-else :size="18" weight="bold" />
        </button>

        <button
          @click="toggleMobile"
          class="mobile-menu-btn"
          :aria-label="mobileOpen ? 'Close navigation' : 'Open navigation'"
          :aria-expanded="mobileOpen"
        >
          <PhX v-if="mobileOpen" :size="22" weight="bold" />
          <PhList v-else :size="22" weight="bold" />
        </button>
      </div>
    </div>

    <!-- Mobile Drawer -->
    <transition name="drawer">
      <div v-if="mobileOpen" class="mobile-drawer" role="dialog" aria-modal="true">
        <div class="mobile-drawer-inner">
          <ul class="mobile-nav-list">
            <li>
              <NuxtLink to="/" class="mobile-nav-link" :class="{ 'is-active': route.path === '/' }">
                Home
              </NuxtLink>
            </li>
            <li v-for="link in navLinks" :key="link.to">
              <NuxtLink
                :to="link.to"
                class="mobile-nav-link"
                :class="{ 'is-active': route.path === link.to || (link.to !== '/' && route.path.startsWith(link.to)) }"
              >
                {{ link.label }}
              </NuxtLink>
            </li>
            <li>
              <a
                v-if="headerProfile.githubUrl"
                :href="headerProfile.githubUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="mobile-nav-link external"
              >
                <span>GitHub Profile</span>
                <PhArrowUpRight :size="18" weight="bold" />
              </a>
            </li>
          </ul>
        </div>
      </div>
    </transition>
  </header>
</template>

<style scoped>
.site-header {
  position: sticky;
  top: 0;
  z-index: 100;
  background-color: var(--bg-primary);
  border-bottom: 1px solid var(--border-subtle);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  transition: var(--transition-theme);
}

.header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 4.25rem;
}

.brand-link {
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
}

.brand-name {
  font-family: var(--font-sans);
  font-size: 1.05rem;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: var(--text-primary);
}

.brand-sub {
  font-family: var(--font-mono);
  font-size: 0.7rem;
  color: var(--text-muted);
  letter-spacing: 0.02em;
  text-transform: uppercase;
}

.desktop-nav {
  display: flex;
  align-items: center;
}

.nav-list {
  display: flex;
  align-items: center;
  gap: 2rem;
}

.nav-link {
  font-size: 0.875rem;
  font-weight: 400;
  color: var(--text-secondary);
  transition: color 0.15s ease;
  position: relative;
  padding: 0.5rem 0;
}

.nav-link:hover,
.nav-link.is-active {
  color: var(--text-primary);
}

.nav-link.is-active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--text-primary);
  border-radius: 1px;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.nav-github-link {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  padding: 0.35rem 0.75rem;
  border-radius: 9999px;
  background: var(--bg-subtle);
  color: var(--text-secondary);
  border: 1px solid var(--border-subtle);
  transition: all 0.2s ease;
}

.nav-github-link:hover {
  color: var(--text-primary);
  background: var(--bg-hover);
  border-color: var(--border-strong);
}

.theme-toggle-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.25rem;
  height: 2.25rem;
  border-radius: 9999px;
  background: var(--bg-subtle);
  color: var(--text-secondary);
  border: 1px solid var(--border-subtle);
  transition: all 0.2s ease;
}

.theme-toggle-btn:hover {
  color: var(--text-primary);
  border-color: var(--border-strong);
  background: var(--bg-hover);
}

.mobile-menu-btn {
  display: none;
  align-items: center;
  justify-content: center;
  width: 2.25rem;
  height: 2.25rem;
  border-radius: 9999px;
  color: var(--text-primary);
}

@media (max-width: 768px) {
  .desktop-nav,
  .nav-github-link {
    display: none;
  }

  .mobile-menu-btn {
    display: inline-flex;
  }
}

.mobile-drawer {
  position: fixed;
  top: 4.25rem;
  left: 0;
  right: 0;
  bottom: 0;
  background: var(--bg-primary);
  border-top: 1px solid var(--border-subtle);
  z-index: 99;
  padding: 2rem 1.5rem;
}

.mobile-nav-list {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.mobile-nav-link {
  font-size: 1.5rem;
  font-weight: 500;
  color: var(--text-secondary);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.mobile-nav-link:hover,
.mobile-nav-link.is-active {
  color: var(--text-primary);
}

.drawer-enter-active,
.drawer-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.drawer-enter-from,
.drawer-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
</style>
