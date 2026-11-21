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
  <div class="mx-auto flex min-h-screen max-w-3xl flex-col justify-between px-5 py-8 md:px-8">
    <a class="font-serif text-xl" href="/">Danni Flaire</a>
    <main>
      <p class="font-mono text-xs uppercase tracking-[0.16em] text-mute">{{ error.statusCode || 500 }}</p>
      <h1 class="mt-4 font-serif text-5xl tracking-tight md:text-7xl">
        {{ missing ? "This page is not on the site." : "This page could not be loaded." }}
      </h1>
      <p class="mt-6 max-w-md text-mute">
        {{ missing ? "The address may have changed, or the project is not published." : "Try again in a moment." }}
      </p>
      <a class="btn mt-10" href="/">Back home</a>
    </main>
    <p class="text-sm text-mute">Danni Flaire</p>
  </div>
</template>
