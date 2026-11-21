<script setup>
const route = useRoute();
const pending = ref(false);

const links = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/projects", label: "Projects" },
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
  <aside class="border-b border-line md:sticky md:top-0 md:h-screen md:border-b-0 md:border-r">
    <div class="flex items-center justify-between px-5 py-5 md:block md:px-6">
      <a class="font-serif text-xl" href="/admin">Admin</a>
      <a class="text-sm text-mute link md:mt-3 md:inline-block" href="/">View site</a>
    </div>
    <nav class="flex gap-5 overflow-x-auto px-5 pb-4 md:flex-col md:gap-3 md:px-6 md:pb-0" aria-label="Admin">
      <NuxtLink
        v-for="link in links"
        :key="link.href"
        :to="link.href"
        class="shrink-0 text-sm"
        :class="current(link.href) ? 'text-white' : 'text-mute'"
        :aria-current="current(link.href) ? 'page' : undefined"
      >
        {{ link.label }}
      </NuxtLink>
    </nav>
    <button class="btn-quiet btn mx-5 mb-5 mt-4 md:mx-6 md:mt-10" type="button" :disabled="pending" @click="logout">
      Log out
    </button>
  </aside>
</template>
