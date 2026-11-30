<script setup>
import { computed } from 'vue';
import { PhSun, PhMoon, PhList, PhX, PhArrowUpRight } from '@phosphor-icons/vue';

const route = useRoute();
const { theme, toggleTheme, initTheme } = useTheme();
const mobileOpen = ref(false);

onMounted(() => {
  initTheme();
});

const { data: headerProfileData } = useFetch("/api/public/contact");
const headerProfile = computed(() => headerProfileData.value?.profile || {});

const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'Projects', to: '/projects' },
  { label: 'Stack', to: '/tools' },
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
          <span class="brand-copy">
            <span class="brand-name">Danni Flaire</span>
            <span class="brand-sub">AI &amp; Software Engineer</span>
          </span>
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
        <NuxtLink
          :to="headerProfile.heroButton2Url || '/contact'"
          class="nav-contact-link"
        >
          <span>{{ headerProfile.heroButton2Label || 'Get in touch' }}</span>
          <PhArrowUpRight :size="15" weight="bold" />
        </NuxtLink>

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
              <NuxtLink
                :to="headerProfile.heroButton2Url || '/contact'"
                class="mobile-nav-link mobile-contact-link"
              >
                <span>{{ headerProfile.heroButton2Label || 'Get in touch' }}</span>
                <PhArrowUpRight :size="18" weight="bold" />
              </NuxtLink>
            </li>
          </ul>
          <button
            @click="toggleTheme"
            class="theme-toggle-btn mobile-theme-btn"
            :aria-label="theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'"
          >
            <PhSun v-if="theme === 'dark'" :size="18" weight="bold" />
            <PhMoon v-else :size="18" weight="bold" />
          </button>
        </div>
      </div>
    </transition>
  </header>
</template>

<style scoped>
.site-header {
  position: sticky;
  top: 1rem;
  z-index: 100;
  width: 100%;
  padding: 0 1rem;
  margin-bottom: -5.25rem;
  background: transparent;
  transition: var(--transition-theme);
  pointer-events: none;
}

.header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 4.25rem;
  max-width: 1240px;
  margin: 0 auto;
  padding: 0 1.5rem;
  border-radius: 9999px;
  background: color-mix(in srgb, var(--bg-secondary) 88%, transparent);
  border: 1px solid var(--border-subtle);
  box-shadow: var(--shadow-sm);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  pointer-events: auto;
}

.brand-link {
  display: inline-flex;
  align-items: center;
  min-width: max-content;
}

.brand-copy {
  display: flex;
  flex-direction: column;
  line-height: 1.1;
  gap: 0.2rem;
}

.brand-name {
  font-family: var(--font-sans);
  font-size: 0.95rem;
  font-weight: 600;
  letter-spacing: -0.025em;
  color: var(--text-primary);
  white-space: nowrap;
}

.brand-sub {
  font-family: var(--font-mono);
  font-size: 0.58rem;
  color: var(--text-muted);
  letter-spacing: 0.07em;
  text-transform: uppercase;
  white-space: nowrap;
}

.desktop-nav {
  display: flex;
  align-items: center;
}

.nav-list {
  display: flex;
  align-items: center;
  gap: 0.15rem;
}

.nav-link {
  display: inline-flex;
  align-items: center;
  font-size: 0.875rem;
  font-weight: 400;
  color: var(--text-secondary);
  transition: color 0.15s ease;
  position: relative;
  padding: 0.4rem 0.7rem;
  border-radius: 8px;
}

.nav-link:hover {
  color: var(--text-primary);
}

.nav-link.is-active {
  color: var(--text-primary);
}

.nav-link.is-active::after {
  content: "";
  position: absolute;
  left: 0.7rem;
  right: 0.7rem;
  bottom: 0.1rem;
  height: 1.5px;
  border-radius: 1px;
  background: currentColor;
  opacity: 0.65;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 0.65rem;
}

.nav-contact-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  min-height: 2.4rem;
  padding: 0.5rem 0.95rem;
  border-radius: 9999px;
  background: var(--text-primary);
  color: var(--bg-primary);
  font-size: 0.8rem;
  font-weight: 500;
  white-space: nowrap;
  transition: opacity 0.2s ease;
}

.nav-contact-link:hover {
  opacity: 0.85;
}

.theme-toggle-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.25rem;
  height: 2.25rem;
  border-radius: 9999px;
  background: transparent;
  color: var(--text-secondary);
  transition: color 0.15s ease;
}

.theme-toggle-btn:hover {
  color: var(--text-primary);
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
  .site-header {
    top: 0.65rem;
    padding: 0 0.75rem;
    margin-bottom: -4.9rem;
  }

  .header-inner {
    height: 3.9rem;
    padding: 0 1.1rem;
  }

  .desktop-nav {
    display: none;
  }

  .header-actions {
    gap: 0.4rem;
  }

  .nav-contact-link {
    min-height: 2.25rem;
    padding: 0.45rem 0.7rem;
    font-size: 0.74rem;
  }

  .mobile-menu-btn {
    display: inline-flex;
  }

  .brand-sub {
    display: none;
  }
}

.mobile-drawer {
  position: fixed;
  top: 5.6rem;
  left: 1rem;
  right: 1rem;
  max-height: calc(100dvh - 7rem);
  overflow-y: auto;
  background: color-mix(in srgb, var(--bg-secondary) 92%, transparent);
  border: 1px solid var(--border-subtle);
  border-radius: 1.25rem;
  box-shadow: var(--shadow-md);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  z-index: 99;
  padding: 1.5rem;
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

.mobile-contact-link {
  margin-top: 0.25rem;
  padding: 0.8rem 1rem;
  border-radius: 9999px;
  background: var(--text-primary);
  color: var(--bg-primary);
  font-size: 1rem;
}

.mobile-contact-link:hover {
  color: var(--bg-primary);
  opacity: 0.88;
}

.mobile-theme-btn {
  margin-top: 0.5rem;
  align-self: flex-start;
  width: 2.75rem;
  height: 2.75rem;
  background: var(--bg-subtle);
  border: 1px solid var(--border-subtle);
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
