<script setup>
import { PhSignOut, PhArrowSquareOut, PhDatabase } from "@phosphor-icons/vue";

const route = useRoute();
const pending = ref(false);

const links = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/projects", label: "Projects" },
  { href: "/admin/experience", label: "Experience" },
  { href: "/admin/tools", label: "Tools" },
  { href: "/admin/settings", label: "Profile" },
  { href: "/admin/seo", label: "SEO" },
];

function current(href) {
  if (href === "/admin") return route.path === "/admin";
  return route.path === href || route.path.startsWith(`${href}/`);
}

async function logout() {
  pending.value = true;
  await $fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
  await navigateTo("/admin/login");
}
</script>

<template>
  <aside class="admin-sidebar" style="display: flex; flex-direction: column; justify-content: space-between; padding: 1.5rem 1.25rem;">
    <div>
      <div style="display: flex; align-items: baseline; justify-content: space-between; margin-bottom: 2rem;">
        <NuxtLink to="/admin" style="font-weight: 600; font-size: 1.125rem; letter-spacing: -0.02em;">
          Admin
        </NuxtLink>
        <NuxtLink to="/" target="_blank" class="link label" style="opacity: 0.6; display: inline-flex; align-items: center; gap: 0.25rem;">
          <span>Site</span>
          <PhArrowSquareOut :size="12" aria-hidden="true" />
        </NuxtLink>
      </div>

      <nav style="display: flex; flex-direction: column; gap: 0.5rem;" aria-label="Admin Navigation">
        <NuxtLink
          v-for="link in links"
          :key="link.href"
          :to="link.href"
          style="padding: 0.5rem 0.75rem; font-size: 0.875rem; transition: background 150ms ease; display: block;"
          :style="{
            background: current(link.href) ? 'rgba(255, 255, 255, 0.08)' : 'transparent',
            fontWeight: current(link.href) ? '500' : '400',
            opacity: current(link.href) ? '1' : '0.6'
          }"
          :aria-current="current(link.href) ? 'page' : undefined"
        >
          {{ link.label }}
        </NuxtLink>
      </nav>
    </div>

    <div style="margin-top: 2rem; padding-top: 1.5rem; border-top: 1px solid var(--border-dim); display: flex; flex-direction: column; gap: 0.75rem;">
      <a
        href="/api/admin/content/export"
        download="site.json"
        class="btn btn-dim"
        style="font-size: 0.625rem; width: 100%;"
      >
        <PhDatabase :size="14" aria-hidden="true" />
        <span>Backup JSON</span>
      </a>

      <button
        class="btn btn-outline"
        type="button"
        style="font-size: 0.625rem; width: 100%;"
        :disabled="pending"
        @click="logout"
      >
        <PhSignOut :size="14" aria-hidden="true" />
        <span>Log Out</span>
      </button>
    </div>
  </aside>
</template>
