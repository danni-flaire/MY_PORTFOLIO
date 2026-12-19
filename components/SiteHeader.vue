<script setup>
import { computed } from "vue";
import {
  PhSun,
  PhMoon,
  PhList,
  PhX,
  PhArrowRight,
  PhGithubLogo,
} from "@phosphor-icons/vue";

const route = useRoute();
const { theme, toggleTheme, initTheme } = useTheme();
const mobileOpen = ref(false);
const mobileMenuButton = ref(null);
const mobileDrawer = ref(null);

onMounted(() => {
  initTheme();
});

const { data: headerProfileData } = useFetch("/api/public/contact");
const headerProfile = computed(() => headerProfileData.value?.profile || {});

const navLinks = [
  { label: "Home", to: "/" },
  { label: "Projects", to: "/projects" },
  { label: "Research", to: "/research" },
  { label: "Writing", to: "/writing" },
  { label: "Stack", to: "/tools" },
  { label: "About", to: "/about" },
];

const isActive = (to) =>
  route.path === to || (to !== "/" && route.path.startsWith(to));

const toggleMobile = async () => {
  mobileOpen.value = !mobileOpen.value;
  if (mobileOpen.value) {
    await nextTick();
    mobileDrawer.value?.querySelector(".mobile-nav-link")?.focus();
  }
};

const closeMobile = async () => {
  if (!mobileOpen.value) return;
  mobileOpen.value = false;
  await nextTick();
  mobileMenuButton.value?.focus();
};

watch(() => route.path, () => {
  mobileOpen.value = false;
});

watch(mobileOpen, (isOpen) => {
  if (import.meta.client) document.body.classList.toggle("navigation-open", isOpen);
});

onBeforeUnmount(() => {
  if (import.meta.client) document.body.classList.remove("navigation-open");
});
</script>

<template>
  <header class="site-header" @keydown.esc="closeMobile">
    <div class="header-inner container-wide">
      <div class="brand">
        <NuxtLink to="/" class="brand-link" aria-label="Danni Flaire homepage">
          <span class="brand-name">Danni Flaire</span>
        </NuxtLink>
        <span class="brand-divider" aria-hidden="true"></span>
      </div>

      <nav class="desktop-nav" aria-label="Main Navigation">
        <ul class="nav-list">
          <li v-for="link in navLinks" :key="link.to">
            <NuxtLink
              :to="link.to"
              class="nav-link"
              :class="{ 'is-active': isActive(link.to) }"
              :aria-current="isActive(link.to) ? 'page' : undefined"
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
          class="icon-action-btn"
          aria-label="GitHub profile"
        >
          <PhGithubLogo :size="18" weight="fill" />
        </a>

        <NuxtLink
          :to="headerProfile.heroButton2Url || '/contact'"
          class="nav-contact-link"
        >
          <span>Contact</span>
          <PhArrowRight :size="13" weight="bold" />
        </NuxtLink>

        <button
          @click="toggleTheme"
          class="icon-action-btn theme-btn"
          :aria-label="theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'"
          type="button"
        >
          <PhSun v-if="theme === 'dark'" :size="16" />
          <PhMoon v-else :size="16" />
        </button>

        <button
          ref="mobileMenuButton"
          @click="toggleMobile"
          class="mobile-menu-btn"
          :aria-expanded="mobileOpen"
          :aria-label="mobileOpen ? 'Close navigation menu' : 'Open navigation menu'"
          aria-controls="mobile-navigation"
        >
          <PhX v-if="mobileOpen" :size="20" />
          <PhList v-else :size="20" />
        </button>
      </div>
    </div>

    <transition name="drawer">
      <div
        v-if="mobileOpen"
        id="mobile-navigation"
        ref="mobileDrawer"
        class="mobile-drawer"
        role="region"
        aria-label="Mobile navigation"
      >
        <div class="container-wide mobile-drawer-inner">
          <ul class="mobile-nav-list">
            <li v-for="link in navLinks" :key="link.to">
              <NuxtLink
                :to="link.to"
                class="mobile-nav-link"
                :class="{ 'is-active': isActive(link.to) }"
                :aria-current="isActive(link.to) ? 'page' : undefined"
              >
                {{ link.label }}
              </NuxtLink>
            </li>
            <li>
              <NuxtLink
                :to="headerProfile.heroButton2Url || '/contact'"
                class="mobile-nav-link mobile-contact-link"
              >
                <span>Contact</span>
                <PhArrowRight :size="16" weight="bold" />
              </NuxtLink>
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
  width: 100%;
  background: color-mix(in srgb, var(--bg-primary) 88%, transparent);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--border-subtle);
}

.header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
  height: 4.25rem;
}

.brand {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  min-width: max-content;
}

.brand-name {
  font-family: var(--font-sans);
  font-size: 0.92rem;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: var(--text-primary);
  white-space: nowrap;
}

.brand-divider {
  width: 1px;
  height: 1.25rem;
  background: var(--border-subtle);
}

.desktop-nav {
  display: flex;
  align-items: center;
}

.nav-list {
  display: flex;
  align-items: center;
  gap: 0.35rem;
}

.nav-link {
  display: inline-flex;
  align-items: center;
  font-size: 0.82rem;
  font-weight: 400;
  color: var(--text-secondary);
  padding: 0.38rem 0.78rem;
  border-radius: 9999px;
  transition: color 0.2s ease, background-color 0.2s ease;
}

.nav-link:hover {
  color: var(--text-primary);
  background: var(--bg-subtle);
}

.nav-link.is-active {
  color: var(--text-primary);
  font-weight: 500;
  background: var(--bg-hover);
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 0.6rem;
}

.icon-action-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.1rem;
  height: 2.1rem;
  border-radius: 9999px;
  color: var(--text-secondary);
  transition: color 0.2s ease, background-color 0.2s ease;
}

.icon-action-btn:hover {
  color: var(--text-primary);
  background: var(--bg-subtle);
}

.theme-btn {
  opacity: 0.75;
}

.theme-btn:hover {
  opacity: 1;
}

.nav-contact-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  height: 2.15rem;
  padding: 0 1rem;
  border-radius: 9999px;
  border: 1px solid var(--border-strong);
  background: transparent;
  color: var(--text-primary);
  font-size: 0.8rem;
  font-weight: 500;
  white-space: nowrap;
  transition: background-color 0.2s ease, border-color 0.2s ease;
}

.nav-contact-link:hover {
  background: var(--bg-hover);
  border-color: var(--text-primary);
}

.mobile-menu-btn {
  display: none;
  align-items: center;
  justify-content: center;
  width: 2.1rem;
  height: 2.1rem;
  border-radius: 9999px;
  border: 1px solid var(--border-subtle);
  color: var(--text-primary);
}

@media (max-width: 820px) {
  .desktop-nav,
  .brand-divider {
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
  overflow-y: auto;
  background: var(--bg-primary);
  border-top: 1px solid var(--border-subtle);
  z-index: 99;
}

.mobile-drawer-inner {
  padding-top: 1.5rem;
  padding-bottom: 3rem;
}

.mobile-nav-list {
  display: flex;
  flex-direction: column;
}

.mobile-nav-link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem 0;
  border-bottom: 1px solid var(--border-subtle);
  font-size: 1.15rem;
  font-weight: 500;
  color: var(--text-secondary);
}

.mobile-nav-link:hover,
.mobile-nav-link.is-active {
  color: var(--text-primary);
}

.mobile-contact-link {
  margin-top: 1.5rem;
  padding: 0.85rem 1.25rem;
  border: 0;
  border-radius: 9999px;
  background: var(--text-primary);
  color: var(--text-inverse);
  font-size: 0.95rem;
}

.drawer-enter-active,
.drawer-leave-active {
  transition: opacity 0.15s ease;
}

.drawer-enter-from,
.drawer-leave-to {
  opacity: 0;
}

:global(body.navigation-open) {
  overflow: hidden;
}

.nav-link:focus-visible,
.nav-contact-link:focus-visible,
.icon-action-btn:focus-visible,
.mobile-nav-link:focus-visible,
.mobile-menu-btn:focus-visible {
  outline: 2px solid var(--text-primary);
  outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
  .drawer-enter-active,
  .drawer-leave-active {
    transition: none;
  }
}
</style>
