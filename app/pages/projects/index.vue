<script setup>
import { useReveal } from "~/composables/useMotion.js";
import { useSiteSeo } from "~/composables/useSiteSeo.js";

const { data, error } = await useFetch("/api/public/projects");

if (error.value || !data.value) {
  throw createError({
    statusCode: error.value?.statusCode || 500,
    statusMessage: error.value?.statusMessage || "Failed to load projects.",
  });
}

const page = computed(() => data.value || {});
const profile = computed(() => page.value.profile || {});
const projects = computed(() => page.value.projects || []);

useSiteSeo(computed(() => page.value.seo));

const mainRef = ref(null);
useReveal(mainRef);
</script>

<template>
  <SiteFrame :name="profile.displayName || 'Danni Flaire'">
    <div
      ref="mainRef"
      class="mx-auto max-w-[72rem] px-5 pb-32 pt-12 md:px-8 md:pt-20"
    >
      <nav class="text-sm text-mute" aria-label="Breadcrumb">
        <NuxtLink class="link" to="/">Home</NuxtLink>
        <span aria-hidden="true"> / </span>
        <span class="text-white">Projects</span>
      </nav>

      <header class="mt-10 border-b border-line pb-12" data-reveal>
        <p class="font-mono text-xs uppercase tracking-[0.16em] text-mute">
          Archive · Index
        </p>
        <h1
          class="mt-4 font-serif text-5xl leading-[0.95] tracking-tight md:text-7xl"
        >
          Engineered Projects
        </h1>
        <p class="mt-6 max-w-2xl text-lg text-mute">
          A catalog of systems, machine learning pipelines, and developer
          tooling. Every project is server-rendered, crawlable, and maintained.
        </p>
      </header>

      <div class="pt-8" data-reveal>
        <ProjectList :projects="projects" />
      </div>
    </div>
  </SiteFrame>
</template>
