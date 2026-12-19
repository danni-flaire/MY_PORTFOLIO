<script setup>
import { computed } from "vue";

const currentYear = new Date().getFullYear();

const { data: profileData } = useFetch("/api/public/contact");
const profile = computed(() => profileData.value?.profile || {});
</script>

<template>
  <footer class="site-footer">
    <div class="container-wide footer-row">
      <NuxtLink to="/" class="footer-brand">
        {{ profile.displayName || "Danni Flaire" }}
      </NuxtLink>

      <p class="footer-tagline">
        Building intelligent systems. One line at a time.
      </p>

      <p class="footer-copy">
        © {{ currentYear }} {{ profile.displayName || "Danni Flaire" }}. All rights reserved.
      </p>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  padding: 2rem 0;
  background: var(--bg-primary);
}

.footer-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem 2rem;
  flex-wrap: wrap;
}

.footer-brand {
  font-size: 0.84rem;
  font-weight: 600;
  color: var(--text-primary);
  letter-spacing: -0.015em;
}

.footer-tagline {
  font-size: 0.78rem;
  color: var(--text-secondary);
}

.footer-copy {
  font-size: 0.74rem;
  color: var(--text-muted);
}

@media (max-width: 720px) {
  .footer-row {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }
}
</style>
