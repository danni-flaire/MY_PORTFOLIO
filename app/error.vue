<script setup>
const props = defineProps({
  error: { type: Object, required: true },
});

const missing = computed(() => props.error?.statusCode === 404);

useSeoMeta({
  title: () => (missing.value ? "Page not found — Danni Flaire" : "Something went wrong — Danni Flaire"),
  robots: "noindex, nofollow",
});
</script>

<template>
  <div class="container" style="min-height: 100vh; display: flex; flex-direction: column; justify-content: space-between; padding-top: 3rem; padding-bottom: 3rem;">
    <NuxtLink to="/" class="link" style="font-weight: 500; font-size: 1.125rem;">
      Danni Flaire
    </NuxtLink>

    <main style="max-width: 36rem;">
      <p class="label" style="opacity: 0.5;">HTTP {{ error.statusCode || 500 }}</p>
      <h1 style="font-size: clamp(2rem, 5vw, 3.5rem); font-weight: 500; letter-spacing: -0.02em; margin-top: 1rem; line-height: 1.1;">
        {{ missing ? "Resource Not Found" : "Execution Error Encountered" }}
      </h1>
      <p style="margin-top: 1.5rem; opacity: 0.6; font-size: 1rem; line-height: 1.6;">
        {{ missing ? "The requested route is either unpublished, archived, or does not exist." : "An unhandled exception occurred during server rendering. Try refreshing." }}
      </p>
      <div style="margin-top: 2.5rem;">
        <NuxtLink to="/" class="btn">
          Return to Homepage
        </NuxtLink>
      </div>
    </main>

    <p class="label" style="opacity: 0.4;">
      Danni Flaire — Systems &amp; Intelligence
    </p>
  </div>
</template>
